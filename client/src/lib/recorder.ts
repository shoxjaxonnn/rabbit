/**
 * Microphone recorder that returns 16 kHz mono 16-bit WAV (VoiceLab accepts wav/mp3/ogg/m4a,
 * while browsers record webm/opus). Exposes a live level for the UI meter.
 */
export class Recorder {
  private stream: MediaStream | null = null
  private rec: MediaRecorder | null = null
  private chunks: Blob[] = []
  private ctx: AudioContext | null = null
  private analyser: AnalyserNode | null = null
  private buf = new Uint8Array(256)

  static supported() {
    return typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined'
  }

  async start() {
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
    this.ctx = new AudioContext()
    const src = this.ctx.createMediaStreamSource(this.stream)
    this.analyser = this.ctx.createAnalyser()
    this.analyser.fftSize = 512
    src.connect(this.analyser)
    this.chunks = []
    this.rec = new MediaRecorder(this.stream)
    this.rec.ondataavailable = (e) => e.data.size && this.chunks.push(e.data)
    this.rec.start(250)
  }

  /** 0..1 loudness for the meter. */
  level() {
    if (!this.analyser) return 0
    this.analyser.getByteTimeDomainData(this.buf)
    let peak = 0
    for (const v of this.buf) peak = Math.max(peak, Math.abs(v - 128))
    return Math.min(1, peak / 64)
  }

  async stop(): Promise<Blob> {
    const rec = this.rec
    if (!rec) throw new Error('not recording')
    const done = new Promise<void>((r) => { rec.onstop = () => r() })
    rec.stop()
    await done
    this.stream?.getTracks().forEach((t) => t.stop())
    const raw = new Blob(this.chunks, { type: rec.mimeType })
    const wav = await toWav(raw, this.ctx!)
    await this.ctx?.close()
    this.ctx = null
    this.rec = null
    return wav
  }

  cancel() {
    try { this.rec?.stop() } catch { /* already stopped */ }
    this.stream?.getTracks().forEach((t) => t.stop())
    void this.ctx?.close()
    this.rec = null
    this.ctx = null
  }
}

async function toWav(blob: Blob, ctx: AudioContext): Promise<Blob> {
  const decoded = await ctx.decodeAudioData(await blob.arrayBuffer())
  const rate = 16000
  const off = new OfflineAudioContext(1, Math.ceil(decoded.duration * rate), rate)
  const src = off.createBufferSource()
  src.buffer = decoded
  src.connect(off.destination)
  src.start()
  const pcm = (await off.startRendering()).getChannelData(0)

  const out = new DataView(new ArrayBuffer(44 + pcm.length * 2))
  const w = (o: number, s: string) => { for (let i = 0; i < s.length; i++) out.setUint8(o + i, s.charCodeAt(i)) }
  w(0, 'RIFF'); out.setUint32(4, 36 + pcm.length * 2, true); w(8, 'WAVE')
  w(12, 'fmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 1, true)
  out.setUint32(24, rate, true); out.setUint32(28, rate * 2, true); out.setUint16(32, 2, true); out.setUint16(34, 16, true)
  w(36, 'data'); out.setUint32(40, pcm.length * 2, true)
  for (let i = 0; i < pcm.length; i++) {
    const s = Math.max(-1, Math.min(1, pcm[i]))
    out.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true)
  }
  return new Blob([out], { type: 'audio/wav' })
}

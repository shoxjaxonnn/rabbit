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

export async function toWav(blob: Blob, ctx: AudioContext): Promise<Blob> {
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

/**
 * Always-on microphone with simple voice-activity detection (Gemini Live style):
 * the mic is opened once; each spoken utterance is cut on ~1.4 s of silence and
 * delivered as a 16 kHz WAV. Listening can be paused while the AI is thinking.
 */
export class LiveMic {
  private stream: MediaStream | null = null
  private ctx: AudioContext | null = null
  private analyser: AnalyserNode | null = null
  private rec: MediaRecorder | null = null
  private chunks: Blob[] = []
  private buf = new Uint8Array(512)
  private raf = 0
  private speaking = false
  private speechStart = 0
  private lastVoice = 0
  private noise = 0.02
  paused = false
  level = 0

  private onSegment: (wav: Blob) => void
  private onState: (s: 'idle' | 'speaking') => void
  private opts: { silenceMs: number; minSpeechMs: number }

  constructor(onSegment: (wav: Blob) => void, onState: (s: 'idle' | 'speaking') => void, opts = { silenceMs: 1400, minSpeechMs: 600 }) {
    this.onSegment = onSegment
    this.onState = onState
    this.opts = opts
  }

  async start() {
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
    this.ctx = new AudioContext()
    const src = this.ctx.createMediaStreamSource(this.stream)
    this.analyser = this.ctx.createAnalyser()
    this.analyser.fftSize = 1024
    src.connect(this.analyser)
    this.loop()
  }

  private rms() {
    this.analyser!.getByteTimeDomainData(this.buf)
    let sum = 0
    for (const v of this.buf) { const x = (v - 128) / 128; sum += x * x }
    return Math.sqrt(sum / this.buf.length)
  }

  private loop = () => {
    this.raf = requestAnimationFrame(this.loop)
    const r = this.rms()
    this.level = Math.min(1, r * 8)
    if (this.paused) return
    const now = performance.now()
    // adaptive noise floor; speech must be clearly above it
    if (!this.speaking) this.noise = this.noise * 0.98 + r * 0.02
    const voiced = r > Math.max(0.025, this.noise * 2.5)
    if (voiced) this.lastVoice = now
    if (!this.speaking && voiced) {
      this.speaking = true
      this.speechStart = now
      this.chunks = []
      this.rec = new MediaRecorder(this.stream!)
      this.rec.ondataavailable = (e) => e.data.size && this.chunks.push(e.data)
      this.rec.start(200)
      this.onState('speaking')
    } else if (this.speaking && now - this.lastVoice > this.opts.silenceMs) {
      this.finish(now - this.speechStart >= this.opts.minSpeechMs + this.opts.silenceMs)
    }
  }

  /** End the current utterance now (e.g. user tapped "tayyor"). */
  flush() { if (this.speaking) this.finish(true) }

  private finish(keep: boolean) {
    this.speaking = false
    this.onState('idle')
    const rec = this.rec
    this.rec = null
    if (!rec) return
    rec.onstop = async () => {
      if (!keep || !this.ctx) return
      const raw = new Blob(this.chunks, { type: rec.mimeType })
      try { this.onSegment(await toWav(raw, this.ctx)) } catch { /* undecodable fragment */ }
    }
    rec.stop()
  }

  stop() {
    cancelAnimationFrame(this.raf)
    try { this.rec?.stop() } catch { /* noop */ }
    this.stream?.getTracks().forEach((t) => t.stop())
    void this.ctx?.close()
    this.ctx = null
  }
}

import { env } from './env.js'
import { AiError } from './claude.js'

const BASE = 'https://back.aisha.group'

/**
 * VoiceLab (Aisha) short-audio STT — synchronous endpoint.
 * Accepts mp3 / wav / ogg / m4a; the browser sends 16 kHz mono WAV.
 */
export async function transcribe(audio: Buffer, mime: string, language: 'uz' | 'ru' | 'en' = 'uz') {
  if (!env.voicelabKey) throw new AiError('VOICELAB_API sozlanmagan', 500)
  const ext = mime.includes('wav') ? 'wav' : mime.includes('ogg') ? 'ogg' : mime.includes('mpeg') ? 'mp3' : mime.includes('mp4') || mime.includes('m4a') ? 'm4a' : 'wav'
  const form = new FormData()
  form.append('audio', new Blob([new Uint8Array(audio)], { type: mime }), `answer.${ext}`)
  form.append('language', language)

  const res = await fetch(`${BASE}/api/v1/stt/post/`, {
    method: 'POST',
    headers: { 'X-Api-Key': env.voicelabKey },
    body: form,
  })
  if (!res.ok) {
    const body = await res.text().catch(() => '')
    const reason: Record<number, string> = {
      400: 'Audio formati noto\'g\'ri yoki audio yo\'q',
      402: 'VoiceLab balansi yetarli emas',
      403: 'VoiceLab: davomiylik chegarasi yoki ruxsat yo\'q',
      503: 'VoiceLab STT vaqtincha ishlamayapti',
    }
    console.error(`[stt] ${res.status} ${body.slice(0, 300)}`)
    throw new AiError(reason[res.status] ?? `VoiceLab xatosi (${res.status})`, 502)
  }
  const data = (await res.json()) as { transcript?: string; duration?: number }
  return { transcript: (data.transcript ?? '').trim(), duration: data.duration ?? null }
}

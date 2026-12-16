import { env } from './env.js'
import { AiError } from './claude.js'

// ElevenLabs Scribe speech-to-text (sync). Docs: https://elevenlabs.io/docs/api-reference/speech-to-text/convert
const URL = 'https://api.elevenlabs.io/v1/speech-to-text'
const LANG = { uz: 'uzb', ru: 'rus', en: 'eng' } as const

const REASON: Record<number, string> = {
  401: 'ElevenLabs API kaliti yaroqsiz',
  402: 'ElevenLabs balansi yetarli emas',
  422: "Audio o'qib bo'lmadi",
  429: "ElevenLabs band, birozdan keyin urinib ko'ring",
}

export async function transcribe(audio: Buffer, mime: string, language: keyof typeof LANG = 'uz') {
  if (!env.elevenKey) throw new AiError('ELEVEN_LABS sozlanmagan', 500)
  const ext = mime.includes('wav') ? 'wav' : mime.includes('ogg') ? 'ogg' : mime.includes('webm') ? 'webm' : mime.includes('mpeg') ? 'mp3' : 'm4a'
  const form = new FormData()
  form.append('model_id', 'scribe_v1')
  form.append('language_code', LANG[language] ?? 'uzb')
  form.append('tag_audio_events', 'false')
  form.append('file', new Blob([new Uint8Array(audio)], { type: mime }), `answer.${ext}`)

  const res = await fetch(URL, { method: 'POST', headers: { 'xi-api-key': env.elevenKey }, body: form })
  const data = (await res.json().catch(() => null)) as { text?: string; detail?: unknown } | null
  if (!res.ok) {
    console.error(`[stt] ${res.status}`, JSON.stringify(data?.detail ?? data).slice(0, 300))
    throw new AiError(REASON[res.status] ?? `ElevenLabs xatosi (${res.status})`, 502)
  }
  return { transcript: (data?.text ?? '').trim(), duration: null as number | null }
}

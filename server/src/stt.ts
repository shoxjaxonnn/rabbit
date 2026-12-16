import { randomUUID } from 'node:crypto'
import { env } from './env.js'
import { AiError } from './claude.js'

const BASE = 'https://api.voicelab.uz/v1'
const POLL_MS = 1000
const DEADLINE_MS = 60_000

interface Job {
  id: string
  status: string
  transcript?: string
  duration_ms?: number
  error?: { code?: string; message?: string }
}

const REASON: Record<string, string> = {
  unauthenticated: "VoiceLab API kaliti yaroqsiz (vlk_live_... kalit kerak)",
  invalid_api_key: "VoiceLab API kaliti yaroqsiz (vlk_live_... kalit kerak)",
  insufficient_scope: "VoiceLab kalitida stt:write / stt:read ruxsati yo'q",
  insufficient_credits: 'VoiceLab balansi yetarli emas',
  invalid_audio: "Audio o'qib bo'lmadi",
  audio_too_large: 'Audio juda katta',
  stt_queue_full: 'VoiceLab band, birozdan keyin urinib ko\'ring',
  rate_limited: 'VoiceLab so\'rovlar chegarasi, birozdan keyin urinib ko\'ring',
}

async function vl(path: string, init: RequestInit) {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${env.voicelabKey}`, ...(init.headers ?? {}) },
  })
  const data = (await res.json().catch(() => null)) as (Job & { error?: { code?: string } }) | null
  if (!res.ok) {
    const code = data?.error?.code ?? ''
    console.error(`[stt] ${res.status} ${code}`)
    throw new AiError(REASON[code] ?? `VoiceLab xatosi (${res.status})`, 502)
  }
  return data as Job
}

/**
 * VoiceLab speech-to-text: submit (202 + id), then poll until completed/failed.
 * Docs: https://docs.voicelab.uz/api/stt
 */
export async function transcribe(audio: Buffer, mime: string, language: 'uz' | 'ru' | 'en' = 'uz') {
  if (!env.voicelabKey) throw new AiError('VOICELAB_API sozlanmagan', 500)
  const ext = mime.includes('wav') ? 'wav' : mime.includes('ogg') ? 'ogg' : mime.includes('webm') ? 'webm' : mime.includes('mpeg') ? 'mp3' : 'm4a'
  const form = new FormData()
  form.append('audio', new Blob([new Uint8Array(audio)], { type: mime }), `answer.${ext}`)
  form.append('language', language)

  const job = await vl('/stt', { method: 'POST', headers: { 'Idempotency-Key': randomUUID() }, body: form })

  const until = Date.now() + DEADLINE_MS
  let cur = job
  while (cur.status !== 'completed') {
    if (cur.status === 'failed') throw new AiError(REASON[cur.error?.code ?? ''] ?? "Ovozni matnga aylantirib bo'lmadi", 502)
    if (Date.now() > until) throw new AiError('VoiceLab javobi kechikdi', 504)
    await new Promise((r) => setTimeout(r, POLL_MS))
    cur = await vl(`/stt/transcriptions/${encodeURIComponent(job.id)}`, { method: 'GET' })
  }
  return { transcript: (cur.transcript ?? '').trim(), duration: cur.duration_ms ? cur.duration_ms / 1000 : null }
}

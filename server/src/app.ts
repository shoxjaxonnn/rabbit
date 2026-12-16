import express, { type NextFunction, type Request, type Response } from 'express'
import multer from 'multer'
import { z } from 'zod'
import { assertKeys, env } from './env.js'
import { AiError } from './claude.js'
import { transcribe } from './stt.js'
import { initStore, store } from './db.js'
import { EvaluatedTurn, StudentCtx, TopicIn, assistant, interviewResult, interviewTurn, parseSyllabus } from './ai.js'

assertKeys()
const app = express()
// DB init is lazy so the same app works as a long-running server and as a serverless function.
const ready = initStore()
app.use((_req, _res, next) => { ready.then(() => next(), next) })
app.use(express.json({ limit: '1mb' }))
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 15 * 1024 * 1024 } })

type Handler = (req: Request, res: Response) => Promise<unknown>
const route = (fn: Handler) => (req: Request, res: Response, next: NextFunction) => fn(req, res).catch(next)

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, claude: !!env.claudeKey, stt: !!env.elevenKey, db: store.mode })
})

// Speech-to-text: browser sends a WAV blob as multipart field "audio".
app.post('/api/stt', upload.single('audio'), route(async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Audio yuborilmadi' })
  const lang = z.enum(['uz', 'ru', 'en']).catch('uz').parse(req.body?.language)
  const t0 = Date.now()
  // keep the recording so staff can listen to the answer later; storage failure must not block STT
  const [out, audioId] = await Promise.all([
    transcribe(req.file.buffer, req.file.mimetype, lang),
    store.saveAudio(req.file.buffer, req.file.mimetype || 'audio/wav').catch((e) => { console.error('[audio]', e.message); return null }),
  ])
  console.log(`[stt] ${req.file.size}B → ${out.transcript.length} chars in ${Date.now() - t0}ms`)
  res.json({ ...out, audioId })
}))

const TurnBody = z.object({
  subject: z.string(),
  topics: z.array(TopicIn).min(1),
  history: z.array(EvaluatedTurn).default([]),
  pending: z.object({ topic: z.string(), kind: z.enum(['theory', 'practice']), question: z.string(), answer: z.string().min(1) }).nullable().default(null),
  maxQuestions: z.number().int().min(1).max(12).default(6),
  focusTopic: z.string().nullable().optional(),
})
app.post('/api/interview/turn', route(async (req, res) => {
  const body = TurnBody.parse(req.body)
  const t0 = Date.now()
  const out = await interviewTurn(body)
  console.log(`[turn] q${body.history.length + 1} in ${Date.now() - t0}ms`)
  res.json(out)
}))

const FinishBody = z.object({
  studentId: z.string(),
  subject: z.string(),
  kind: z.enum(['official', 'practice']).default('official'),
  hemis: z.number().nullable().default(null),
  topics: z.array(TopicIn).min(1),
  history: z.array(EvaluatedTurn).min(1),
})
app.post('/api/interview/finish', route(async (req, res) => {
  const body = FinishBody.parse(req.body)
  const result = await interviewResult(body)
  const saved = await store.save({ studentId: body.studentId, subject: body.subject, kind: body.kind, history: body.history, result })
  res.json(saved)
}))

app.get('/api/results/latest', route(async (req, res) => {
  const studentId = String(req.query.student ?? '')
  const kind = req.query.kind === 'practice' ? 'practice' : req.query.kind === 'official' ? 'official' : undefined
  res.json(await store.latest(studentId, kind))
}))
app.get('/api/results', route(async (req, res) => {
  const kind = req.query.kind === 'practice' ? 'practice' : req.query.kind === 'official' ? 'official' : undefined
  res.json(await store.list(kind, 50))
}))
app.get('/api/audio/:id', route(async (req, res) => {
  const a = await store.getAudio(String(req.params.id))
  if (!a) return res.status(404).json({ error: 'Audio topilmadi' })
  res.setHeader('content-type', a.mime)
  res.setHeader('cache-control', 'private, max-age=86400')
  res.send(a.data)
}))
app.get('/api/results/:id', route(async (req, res) => {
  const r = await store.get(String(req.params.id))
  if (!r) return res.status(404).json({ error: 'Natija topilmadi' })
  res.json(r)
}))

const AssistantBody = z.object({ prompt: z.string().min(1).max(2000), subject: z.string(), student: StudentCtx, topics: z.array(TopicIn).min(1) })
app.post('/api/assistant', route(async (req, res) => {
  res.json(await assistant(AssistantBody.parse(req.body)))
}))

app.post('/api/syllabus/parse', route(async (req, res) => {
  const { text } = z.object({ text: z.string().min(40, 'Sillabus matni juda qisqa') }).parse(req.body)
  res.json(await parseSyllabus(text))
}))

// Errors: validation → 400, AI/STT → their status, everything else → 500. Never leak keys.
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof z.ZodError) return res.status(400).json({ error: "So'rov noto'g'ri", details: err.issues.slice(0, 5) })
  if (err instanceof AiError) return res.status(err.status).json({ error: err.message })
  const status = (err as { status?: number }).status
  console.error('[error]', err)
  if (status === 401) return res.status(502).json({ error: 'Claude API kaliti yaroqsiz' })
  if (status === 429) return res.status(503).json({ error: "AI band, birozdan so'ng qayta urinib ko'ring" })
  res.status(500).json({ error: 'Server xatosi' })
})

export default app

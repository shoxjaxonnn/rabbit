import { masteryGrid, subject, topics, type Mastery, type Student } from '../data/mock'

export class ApiError extends Error {}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response
  try {
    res = await fetch(path, init)
  } catch {
    throw new ApiError("Serverga ulanib bo'lmadi. Backend ishga tushganini tekshiring.")
  }
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new ApiError((data as { error?: string } | null)?.error ?? `Xato (${res.status})`)
  return data as T
}
const post = <T>(path: string, body: unknown) =>
  call<T>(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })

export const syllabus = topics.map((t) => ({ id: t.id, name: t.name, prereq: t.prereq }))

// ---------- types ----------
export type Kind = 'theory' | 'practice'
export type Verdict = 'mastered' | 'partial' | 'gap'
export interface Score { label: string; score: number; quote: string }
export interface Question { topic: string; kind: Kind; question: string; note: string | null }
export interface EvaluatedTurn { topic: string; kind: Kind; question: string; answer: string; verdict: Verdict; scores: Score[]; feedback?: string; note?: string | null; audioId?: string | null }
export interface TurnResponse { evaluation: { verdict: Verdict; scores: Score[]; feedback: string } | null; next: Question | null }
export interface PlanItem { topic: string; why: string; how: string; weeks: number }
export interface DiagnosticResult {
  verified: number; theory: number | null; practice: number | null; hemis: number | null
  topicStatus: { topic: string; status: Mastery }[]
  rootGap: { topic: string; blocks: string } | null
  explanation: string
  plan: PlanItem[]
}
export interface StoredResult { id: string; studentId: string; subject: string; kind: 'official' | 'practice'; createdAt: string; history: EvaluatedTurn[]; result: DiagnosticResult }

// ---------- endpoints ----------
export const api = {
  health: () => call<{ ok: boolean; claude: boolean; stt: boolean; db: string }>('/api/health'),

  stt: (wav: Blob, language = 'uz') => {
    const form = new FormData()
    form.append('audio', wav, 'answer.wav')
    form.append('language', language)
    return call<{ transcript: string; duration: number | null; audioId: string | null }>('/api/stt', { method: 'POST', body: form })
  },

  turn: (history: EvaluatedTurn[], pending: Omit<EvaluatedTurn, 'verdict' | 'scores'> | null, opts: { maxQuestions: number; focusTopic?: string | null }) =>
    post<TurnResponse>('/api/interview/turn', {
      subject: subject.name,
      topics: syllabus,
      history: history.map(({ topic, kind, question, answer, verdict, scores }) => ({ topic, kind, question, answer, verdict, scores })),
      pending: pending && { topic: pending.topic, kind: pending.kind, question: pending.question, answer: pending.answer },
      maxQuestions: opts.maxQuestions,
      focusTopic: opts.focusTopic ?? null,
    }),

  finish: (studentId: string, hemis: number | null, history: EvaluatedTurn[], kind: 'official' | 'practice') =>
    post<StoredResult>('/api/interview/finish', {
      studentId, subject: subject.name, kind, hemis, topics: syllabus,
      history: history.map(({ topic, kind: k, question, answer, verdict, scores, feedback, audioId }) => ({ topic, kind: k, question, answer, verdict, scores, feedback, ...(audioId ? { audioId } : {}) })),
    }),

  list: (kind?: 'official' | 'practice') => call<StoredResult[]>(`/api/results${kind ? `?kind=${kind}` : ''}`),

  latest: (studentId: string, kind?: 'official' | 'practice') =>
    call<StoredResult | null>(`/api/results/latest?student=${encodeURIComponent(studentId)}${kind ? `&kind=${kind}` : ''}`),

  assistant: (prompt: string, s: Student) =>
    post<{ kind: 'plan' | 'answer'; text: string; plan: PlanItem[] }>('/api/assistant', {
      prompt,
      subject: subject.name,
      topics: syllabus,
      student: {
        name: s.name, group: s.group, hemis: s.hemis, computed: s.computed, verified: s.verified ?? null,
        signals: s.signals,
        mastery: topics.map((t) => ({ topic: t.name, status: masteryGrid[s.id]?.[t.id] ?? 'untested' })),
      },
    }),

  parseSyllabus: (text: string) =>
    post<{ topics: { name: string; prereq: string[] }[]; questions: { topic: string; kind: Kind; question: string }[] }>('/api/syllabus/parse', { text }),
}

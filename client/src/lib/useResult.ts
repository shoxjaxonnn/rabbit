import { useEffect, useState } from 'react'
import { masteryGrid, sampleInterview as demoInterview, sampleResult as demoResult, subject, topics, type Mastery, type QuestionTurn } from '../data/mock'
import { api, type StoredResult } from './api'

const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr']
const fmtDate = (iso: string) => { const d = new Date(iso); return `${d.getDate()}-${MONTHS[d.getMonth()]}, ${d.getFullYear()}` }

/**
 * Latest real diagnostic result for a student (or a specific id), shaped like the demo data
 * so result pages render either. Falls back to the seeded demo result when none exists yet.
 */
export function useResultData(studentId: string, id?: string | null) {
  const [stored, setStored] = useState<StoredResult | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    const req = id && /^\d+$/.test(id) ? fetch(`/api/results/${id}`).then((r) => (r.ok ? r.json() : null)) : api.latest(studentId, 'official')
    req.then((r: StoredResult | null) => { if (alive) setStored(r) })
      .catch(() => { if (alive) setStored(null) })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [studentId, id])

  if (!stored) {
    return { live: false, loading, sampleResult: demoResult, sampleInterview: demoInterview, grid: masteryGrid[studentId] ?? {} }
  }

  const r = stored.result
  const byName = new Map(r.topicStatus.map((t) => [t.topic, t.status]))
  const grid: Record<string, Mastery> = {}
  for (const t of topics) grid[t.id] = (byName.get(t.name) as Mastery | undefined) ?? 'untested'

  return {
    live: true,
    loading,
    grid,
    sampleResult: {
      studentId: stored.studentId,
      date: fmtDate(stored.createdAt),
      subject: stored.subject || subject.name,
      verified: r.verified,
      hemis: r.hemis ?? 0,
      theory: r.theory ?? r.verified,
      practice: r.practice ?? r.verified,
      rootGap: r.rootGap ?? { topic: "Yo'q", blocks: 'keyingi mavzular' },
      explanation: r.explanation,
      plan: r.plan,
    },
    sampleInterview: stored.history.map<QuestionTurn>((h) => ({
      topic: h.topic, kind: h.kind, question: h.question, transcript: h.answer, verdict: h.verdict,
      scores: h.scores, note: h.note ?? undefined, audioId: h.audioId ?? undefined, feedback: h.feedback,
    })),
  }
}

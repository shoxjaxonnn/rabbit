import { useCallback, useEffect, useState } from 'react'
import { masteryGrid, sampleInterview, sampleResult, topics, type Mastery } from './mock'

// The demo student on the student side.
export const ME_ID = 's2'
export const myMastery = masteryGrid[ME_ID]

export interface PlanTask { id: string; label: string; minutes: number }
export interface PlanStep {
  id: string
  topic: string
  why: string
  how: string
  weeks: number
  after?: string // id of step that must be finished first
  tasks: PlanTask[]
}

const TASKS: Record<string, PlanTask[]> = {
  "Lug'atlar": [
    { id: 'l1', label: "Qisqa video: lug'at nima va qachon kerak", minutes: 8 },
    { id: 'l2', label: "Kalit-qiymat bo'yicha 5 ta amaliy mashq", minutes: 40 },
    { id: 'l3', label: 'Kurator bilan 15 daqiqalik suhbat', minutes: 15 },
    { id: 'l4', label: 'Mini-test: 5 savol', minutes: 10 },
  ],
  Rekursiya: [
    { id: 'r1', label: "To'xtash sharti haqida qisqa o'qish", minutes: 10 },
    { id: 'r2', label: "3 ta masala: faktorial, Fibonachchi, raqamlar yig'indisi", minutes: 45 },
    { id: 'r3', label: 'Chaqiruvlar jadvalini qo\'lda chizish', minutes: 15 },
  ],
  'Fayllar bilan ishlash': [
    { id: 'f1', label: "CSV faylni o'qish", minutes: 20 },
    { id: 'f2', label: "Ma'lumotni lug'atga yuklash", minutes: 25 },
    { id: 'f3', label: 'Mini-loyiha: baholar jurnali', minutes: 60 },
  ],
}

export const planSteps: PlanStep[] = sampleResult.plan.map((p, i) => ({
  id: `p${i + 1}`,
  ...p,
  after: p.topic === 'Fayllar bilan ishlash' ? 'p1' : undefined,
  tasks: TASKS[p.topic] ?? [],
}))

const KEY = 'tasdiq.plan.done'
const DEFAULT_DONE: Record<string, boolean> = { l1: true }

// Plan task completion, persisted so the home, plan and map screens agree.
export function usePlanProgress() {
  const [done, setDone] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(KEY)
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : DEFAULT_DONE
    } catch {
      return DEFAULT_DONE
    }
  })
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(done))
  }, [done])

  const toggle = useCallback((id: string) => setDone((d) => ({ ...d, [id]: !d[id] })), [])
  const stepDone = (s: PlanStep) => s.tasks.every((t) => done[t.id])
  const stepCount = (s: PlanStep) => s.tasks.filter((t) => done[t.id]).length
  const locked = (s: PlanStep) => {
    if (!s.after) return false
    const prev = planSteps.find((p) => p.id === s.after)
    return prev ? !stepDone(prev) : false
  }
  const allTasks = planSteps.flatMap((s) => s.tasks)
  const total = allTasks.length
  const completed = allTasks.filter((t) => done[t.id]).length
  const current = planSteps.find((s) => !stepDone(s) && !locked(s))
  return { done, toggle, stepDone, stepCount, locked, total, completed, current, reset: () => setDone(DEFAULT_DONE) }
}

export interface TopicDetail {
  id: string
  name: string
  order: number
  status: Mastery
  prereq: { id: string; name: string; status: Mastery }[]
  explain: string
  evidence?: { quote: string; question: string }
  inPlan?: string
}

const EXPLAIN: Record<Mastery, string> = {
  mastered: "Intervyuda bu mavzuni o'z so'zingiz bilan, misol bilan tushuntirdingiz.",
  partial: "Asosiy g'oyani bilasiz, lekin ayrim muhim qism hali mustahkam emas.",
  gap: "Bu mavzu hali o'zlashtirilmagan. Undan keyingi mavzular ham shunga tayanadi.",
  untested: "Bu mavzu hali diagnostikada tekshirilmagan.",
}

export const topicDetails: TopicDetail[] = topics.map((t) => {
  const status = myMastery[t.id] ?? 'untested'
  const turn = sampleInterview.find((q) => q.topic === t.name)
  const step = planSteps.find((s) => s.topic === t.name)
  let explain = EXPLAIN[status]
  if (t.name === sampleResult.rootGap.topic) explain = `Ildiz bo'shliq: ${sampleResult.rootGap.blocks} mavzusi shunga tayanadi. Avval shuni yoping.`
  if (turn?.verdict === 'partial' && turn.note) explain = "To'xtash shartini aniq tushuntira olmadingiz. Funksiyalar mustahkam — demak, bo'shliq Rekursiyaning o'zida."
  return {
    id: t.id,
    name: t.name,
    order: t.order,
    status,
    prereq: t.prereq.map((p) => {
      const pt = topics.find((x) => x.id === p)!
      return { id: p, name: pt.name, status: myMastery[p] ?? 'untested' }
    }),
    explain,
    evidence: turn ? { quote: turn.transcript, question: turn.question } : undefined,
    inPlan: step?.id,
  }
})

export const notifications = [
  { id: 'n1', title: 'Yangi diagnostika tayinlandi', body: 'Dekanat (M. Yusupova): Dasturlash asoslari, 18-dekabrgacha.', time: '2 soat oldin', unread: true },
  { id: 'n2', title: 'Rejangiz yangilandi', body: "Lug'atlar birinchi o'ringa qo'yildi — Fayllar mavzusi shunga tayanadi.", time: 'Kecha', unread: true },
  { id: 'n3', title: 'Natija tayyor', body: "Tasdiqlangan o'zlashtirish: 81. Batafsil ko'ring.", time: '14-dekabr', unread: false },
]

export const weekActivity = [
  { day: 'Du', minutes: 25 },
  { day: 'Se', minutes: 40 },
  { day: 'Ch', minutes: 0 },
  { day: 'Pa', minutes: 35 },
  { day: 'Ju', minutes: 55 },
  { day: 'Sh', minutes: 20 },
  { day: 'Ya', minutes: 0 },
]

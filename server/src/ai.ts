import { z } from 'zod'
import { structured } from './claude.js'

export const CRITERIA = ["To'g'rilik", 'Chuqurlik', "Qo'llay olish", 'Mustaqil fikrlash'] as const

// ---------- shared input shapes ----------
export const TopicIn = z.object({ id: z.string(), name: z.string(), prereq: z.array(z.string()).default([]) })
const Kind = z.enum(['theory', 'practice'])
const Verdict = z.enum(['mastered', 'partial', 'gap'])

export const EvaluatedTurn = z.object({
  topic: z.string(),
  kind: Kind,
  question: z.string(),
  answer: z.string(),
  verdict: Verdict,
  scores: z.array(z.object({ label: z.string(), score: z.number(), quote: z.string() })),
  // stored recording of the spoken answer (answer_audio.id); absent for typed answers
  audioId: z.string().optional(),
  feedback: z.string().optional(),
})
export type EvaluatedTurn = z.infer<typeof EvaluatedTurn>

const SYSTEM_BASE = `Siz "Tasdiq" platformasining diagnostika suhbatdoshisiz. Universitet talabasining bilimini
o'zbek tilida (lotin yozuvi) og'zaki intervyu orqali tekshirasiz. Talaba javobini ovoz bilan aytadi, matn STT orqali keladi —
shuning uchun imlo va tinish xatolariga e'tibor bermang, faqat mazmunni baholang.
Qoidalar: hurmatli va xolis bo'ling; hech qachon talabani yoki o'qituvchini ayblamang; faqat berilgan sillabus mavzularidan foydalaning.`

function topicList(topics: z.infer<typeof TopicIn>[]) {
  const byId = new Map(topics.map((t) => [t.id, t.name]))
  return topics.map((t, i) => `${i + 1}. ${t.name}${t.prereq.length ? ` (tayanadi: ${t.prereq.map((p) => byId.get(p) ?? p).join(', ')})` : ''}`).join('\n')
}

// ---------- one interview turn: grade the pending answer and choose the next question ----------
const TurnOut = z.object({
  evaluation: z.object({
    verdict: Verdict,
    scores: z.array(z.object({ label: z.enum(CRITERIA), score: z.number().int(), quote: z.string() })),
    feedback: z.string(),
  }).nullable(),
  next: z.object({
    topic: z.string(),
    kind: Kind,
    question: z.string(),
    note: z.string().nullable(),
  }).nullable(),
})

export async function interviewTurn(input: {
  subject: string
  topics: z.infer<typeof TopicIn>[]
  history: EvaluatedTurn[]
  pending: { topic: string; kind: 'theory' | 'practice'; question: string; answer: string } | null
  maxQuestions: number
  focusTopic?: string | null
}) {
  const asked = input.history.length + (input.pending ? 1 : 0)
  const remaining = Math.max(0, input.maxQuestions - asked)
  const hist = input.history.map((h, i) =>
    `${i + 1}. [${h.topic} · ${h.kind === 'theory' ? 'nazariya' : 'amaliyot'}] S: ${h.question}\n   J: ${h.answer}\n   Baho: ${h.verdict}`).join('\n')

  const user = `Fan: ${input.subject}
Sillabus mavzulari (o'rganish tartibida):
${topicList(input.topics)}
${input.focusTopic ? `\nMashq mavzusi: ${input.focusTopic} — savollarni asosan shu mavzu va uning tayanchlaridan bering.\n` : ''}
Oldingi savol-javoblar:
${hist || "(hali yo'q)"}

${input.pending ? `BAHOLANADIGAN JAVOB:
Mavzu: ${input.pending.topic} (${input.pending.kind === 'theory' ? 'nazariya' : 'amaliyot'})
Savol: ${input.pending.question}
Talaba javobi: """${input.pending.answer}"""` : 'Bu intervyuning boshlanishi — baholanadigan javob yo\'q, evaluation = null.'}

Qolgan savollar soni: ${remaining}.

Vazifa:
1) ${input.pending ? `Javobni 4 mezon bo'yicha 0–4 butun son bilan baholang: ${CRITERIA.join(', ')}. Har bir mezon uchun quote — talaba javobidan aynan iqtibos (javobda bo'lmasa, nima yetishmaganini qisqa yozing). verdict: o'rtacha ≥3 → mastered, 2–2.9 → partial, <2 → gap. feedback — 1 jumla, talabaga do'stona.` : 'evaluation = null.'}
2) ${remaining > 0 ? `Keyingi savolni tanlang (adaptiv): agar javob zaif bo'lsa (gap), shu mavzuning tayanch mavzusiga tushib, bo'shliq qayerdan boshlanganini aniqlang va note ga sababini 1 jumlada yozing (masalan "Rekursiya zaif — tayanch mavzu Funksiyalarni tekshiramiz"). Kuchli bo'lsa, keyingi tekshirilmagan mavzuga o'ting. Nazariya va amaliyot savollarini almashtirib bering. Savol qisqa, aniq, og'zaki javob berish mumkin bo'lgan (kod yozdirmang, "qanday ishlaydi / qachon ishlatasiz / misol keltiring" uslubida). note kerak bo'lmasa null.` : 'Savollar tugadi — next = null.'}`

  const out = await structured({ schema: TurnOut, system: SYSTEM_BASE, user, effort: 'low', maxTokens: 4000 })
  if (out.evaluation) {
    out.evaluation.scores = CRITERIA.map((label) => {
      const s = out.evaluation!.scores.find((x) => x.label === label)
      return { label, score: Math.max(0, Math.min(4, Math.round(s?.score ?? 0))), quote: s?.quote ?? '' }
    })
  }
  if (remaining <= 0) out.next = null
  return out
}

// ---------- final result: deterministic scores + AI explanation and plan ----------
const ResultOut = z.object({
  topicStatus: z.array(z.object({ topic: z.string(), status: z.enum(['mastered', 'partial', 'gap', 'untested']) })),
  rootGap: z.object({ topic: z.string(), blocks: z.string() }).nullable(),
  explanation: z.string(),
  plan: z.array(z.object({ topic: z.string(), why: z.string(), how: z.string(), weeks: z.number().int() })),
})

const turnScore = (t: EvaluatedTurn) => Math.round((t.scores.reduce((a, s) => a + s.score, 0) / (4 * Math.max(1, t.scores.length))) * 100)
const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null)

export async function interviewResult(input: { subject: string; hemis: number | null; topics: z.infer<typeof TopicIn>[]; history: EvaluatedTurn[] }) {
  const verified = avg(input.history.map(turnScore)) ?? 0
  const theory = avg(input.history.filter((h) => h.kind === 'theory').map(turnScore))
  const practice = avg(input.history.filter((h) => h.kind === 'practice').map(turnScore))

  const user = `Fan: ${input.subject}
Sillabus:
${topicList(input.topics)}

Intervyu (${input.history.length} savol):
${input.history.map((h, i) => `${i + 1}. [${h.topic} · ${h.kind}] ${h.verdict} (${turnScore(h)}%) — S: ${h.question} | J: ${h.answer}`).join('\n')}

Hisoblangan: tasdiqlangan o'zlashtirish ${verified}, nazariya ${theory ?? '—'}, amaliyot ${practice ?? '—'}. HEMIS bahosi: ${input.hemis ?? "noma'lum"}.

Vazifa:
- topicStatus: sillabusdagi HAR BIR mavzu uchun holat (intervyuda tekshirilmagan bo'lsa, tayanch mantiqidan xulosa qilmang — "untested").
- rootGap: topic — eng chuqur bo'shliq mavzusi nomi; blocks — sillabusda shu mavzuga tayanadigan keyingi mavzuning FAQAT NOMI (gap emas). Bunday mavzu bo'lmasa blocks = "". Bo'shliq bo'lmasa rootGap = null.
- explanation: 2–3 jumla, nega tasdiqlangan natija HEMIS bahosidan farq qilishi mumkinligini dalillar bilan, hurmatli tonda.
- plan: 2–4 qadam, faqat sillabus mavzulari, ildiz bo'shliqdan boshlab tartibda; why — nega shu qadam, how — aniq mashqlar, weeks — 1–3.`

  const ai = await structured({ schema: ResultOut, system: SYSTEM_BASE, user, effort: 'medium', maxTokens: 6000 })
  const names = new Set(input.topics.map((t) => t.name))
  return {
    verified,
    theory,
    practice,
    hemis: input.hemis,
    ...ai,
    rootGap: ai.rootGap && names.has(ai.rootGap.topic)
      ? { topic: ai.rootGap.topic, blocks: names.has(ai.rootGap.blocks) ? ai.rootGap.blocks : 'keyingi mavzular' }
      : null,
    plan: ai.plan.filter((p) => names.has(p.topic)),
  }
}

// ---------- staff AI assistant ----------
const AssistantOut = z.object({
  kind: z.enum(['plan', 'answer']),
  text: z.string(),
  plan: z.array(z.object({ topic: z.string(), why: z.string(), how: z.string(), weeks: z.number().int() })),
})

export const StudentCtx = z.object({
  name: z.string(),
  group: z.string(),
  hemis: z.number(),
  computed: z.number(),
  verified: z.number().nullable().optional(),
  signals: z.array(z.object({ label: z.string(), detail: z.string() })).default([]),
  mastery: z.array(z.object({ topic: z.string(), status: z.string() })).default([]),
})

export async function assistant(input: { prompt: string; subject: string; student: z.infer<typeof StudentCtx>; topics: z.infer<typeof TopicIn>[] }) {
  const s = input.student
  const user = `Dekanat yoki o'qituvchi so'rovi: """${input.prompt}"""

Talaba: ${s.name}, ${s.group}. HEMIS ${s.hemis}, hisoblangan ${s.computed}${s.verified ? `, tasdiqlangan ${s.verified}` : ''}.
Signallar:
${s.signals.map((x) => `- ${x.label}: ${x.detail}`).join('\n') || '- yo\'q'}
Mavzular bo'yicha holat (${input.subject}):
${s.mastery.map((m) => `- ${m.topic}: ${m.status}`).join('\n') || '- diagnostika yo\'q'}
Sillabus:
${topicList(input.topics)}

Agar so'rov reja/individual reja/dastur haqida bo'lsa: kind="plan", text — 1 jumlalik kirish, plan — 2–4 qadam faqat sillabus mavzularidan, bo'shliq mavzularidan boshlab tartibda (why, how — aniq mashqlar, weeks).
Aks holda: kind="answer", text — 2–4 jumla, signallarga tayangan aniq javob, plan = [].`

  const out = await structured({ schema: AssistantOut, system: SYSTEM_BASE + '\nHozir siz dekanat xodimi va o\'qituvchiga yordamchi sifatida javob berasiz.', user, effort: 'low', maxTokens: 4000 })
  const names = new Set(input.topics.map((t) => t.name))
  return { ...out, plan: out.plan.filter((p) => names.has(p.topic)) }
}

// ---------- syllabus → topic graph ----------
const SyllabusOut = z.object({
  topics: z.array(z.object({ name: z.string(), prereq: z.array(z.string()) })),
  questions: z.array(z.object({ topic: z.string(), kind: Kind, question: z.string() })),
})

export async function parseSyllabus(text: string) {
  const user = `Quyidagi sillabus matnidan fan mavzularini o'rganish tartibida ajrating (6–14 ta), har biri uchun tayanch (prereq) mavzular nomini bering (faqat ro'yxatdagi nomlar, oldin kelganlardan).
Har mavzu uchun 1–2 ta og'zaki diagnostika savoli (nazariya yoki amaliyot) taklif qiling.

Sillabus:
"""${text.slice(0, 20000)}"""`
  const out = await structured({ schema: SyllabusOut, system: SYSTEM_BASE, user, effort: 'low', maxTokens: 6000 })
  const names = new Set(out.topics.map((t) => t.name))
  return { topics: out.topics.map((t) => ({ ...t, prereq: t.prereq.filter((p) => names.has(p) && p !== t.name) })), questions: out.questions }
}

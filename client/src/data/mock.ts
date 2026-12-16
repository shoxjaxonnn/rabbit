// Synthetic demo data — every name and number here is invented for the prototype.

export type GapType = 'inflated' | 'hidden' | 'declining' | 'stable'
export type Mastery = 'mastered' | 'partial' | 'gap' | 'untested'
export type TeacherStyle = 'strict' | 'balanced' | 'lenient'

export const GAP_LABEL: Record<GapType, string> = {
  inflated: 'Shishirilgan',
  hidden: 'Yashirin salohiyat',
  declining: 'Pasaymoqda',
  stable: 'Barqaror',
}

export const MASTERY_LABEL: Record<Mastery, string> = {
  mastered: "O'zlashtirgan",
  partial: 'Qisman',
  gap: "Bo'shliq",
  untested: 'Tekshirilmagan',
}

export const STYLE_LABEL: Record<TeacherStyle, string> = {
  strict: "Qattiqqo'l",
  balanced: 'Muvozanatli',
  lenient: 'Yumshoq',
}

export interface Signal {
  label: string
  detail: string
}

export interface Student {
  id: string
  name: string
  group: string
  hemis: number
  computed: number
  verified?: number
  gap: GapType
  reason: string
  signals: Signal[]
  trend: number[] // weekly average, 12 weeks
  attendance: number[] // weekly %, 12 weeks
  components: { jn: number; on: number; yn: number } // HEMIS ballari: JN /40, ON /20, YN /40
  diagnostic?: 'assigned' | 'in_progress' | 'done'
  resultId?: string // latest real diagnostic (set from the backend)
}

export const students: Student[] = [
  {
    id: 's1', name: 'Aliyev Jasur', group: 'KI_24-07', hemis: 75, computed: 61, gap: 'inflated',
    reason: 'JN 37/40, YN 22/40 — yakuniyda keskin tushish',
    signals: [
      { label: 'Komponentlar nomuvofiq', detail: 'Joriy nazorat 37/40 (92%), yakuniy nazorat 22/40 (54%): 38 foiz punkt farq.' },
      { label: 'Yumshoq baholovchi', detail: "Dasturlash asoslari o'qituvchisi o'rtachadan +9 yuqori baholaydi." },
    ],
    trend: [84, 85, 86, 85, 87, 86, 86, 85, 86, 86, 86, 86],
    attendance: [96, 94, 95, 97, 93, 95, 94, 96, 95, 94, 95, 96],
    components: { jn: 37, on: 16, yn: 22 },
  },
  {
    id: 's2', name: 'Karimova Nilufar', group: 'KI_24-08', hemis: 58, computed: 79, verified: 81, gap: 'hidden',
    reason: 'Dasturlash 94%, qolgan fanlar 66%',
    signals: [
      { label: 'Notekis profil', detail: "Dasturlash fanlarida 94%, qolgan fanlarda o'rtacha 66%." },
      { label: 'Topshiriqlar muddatidan oldin', detail: '12 topshiriqdan 11 tasi muddatidan oldin, o\'rtacha 91 ball.' },
      { label: "Qattiqqo'l baholovchi", detail: "Oliy matematika o'qituvchisi o'rtachadan −11 past baholaydi." },
    ],
    trend: [55, 57, 56, 58, 57, 59, 58, 57, 58, 59, 58, 58],
    attendance: [92, 90, 94, 91, 93, 92, 90, 94, 92, 93, 91, 92],
    components: { jn: 24, on: 11, yn: 23 },
    diagnostic: 'done',
  },
  {
    id: 's3', name: 'Tursunov Bekzod', group: 'KI_24-07', hemis: 82, computed: 70, gap: 'declining',
    reason: 'Davomat 4 haftada 95% → 58%',
    signals: [
      { label: 'Pasayish trendi', detail: "Oxirgi 4 haftada haftalik o'rtacha 88 dan 71 ga tushdi." },
      { label: 'Davomat keskin tushdi', detail: '4 hafta ichida 95% dan 58% ga.' },
    ],
    trend: [88, 89, 88, 90, 89, 88, 89, 88, 82, 77, 74, 71],
    attendance: [96, 95, 97, 95, 96, 94, 95, 95, 80, 71, 62, 58],
    components: { jn: 34, on: 16, yn: 32 },
    diagnostic: 'assigned',
  },
  {
    id: 's4', name: 'Rahimova Madina', group: 'KI_24-08', hemis: 88, computed: 72, gap: 'inflated',
    reason: 'Yumshoq baholovchi: +8 tuzatildi',
    signals: [
      { label: 'Yumshoq baholovchi', detail: "Bahoning 3 fani yumshoq baholovchidan: +8 ball tuzatish qo'llandi." },
      { label: 'Komponentlar nomuvofiq', detail: 'Joriy nazorat 95, oraliq 71.' },
    ],
    trend: [89, 90, 91, 90, 89, 90, 91, 90, 90, 89, 90, 90],
    attendance: [98, 97, 96, 98, 97, 96, 98, 97, 96, 97, 98, 97],
    components: { jn: 38, on: 14, yn: 36 },
  },
  {
    id: 's5', name: 'Xolmatov Sardor', group: 'KI_24-07', hemis: 65, computed: 77, gap: 'hidden',
    reason: "Topshiriqlar a'lo, imtihon past",
    signals: [
      { label: 'Komponentlar nomuvofiq', detail: "Topshiriqlar o'rtacha 89, yozma imtihon 52." },
      { label: 'Davomat ↔ baho', detail: 'Davomat 97%, lekin umumiy baho 62.' },
    ],
    trend: [60, 61, 63, 62, 61, 62, 63, 62, 61, 62, 62, 62],
    attendance: [97, 98, 96, 97, 98, 97, 96, 98, 97, 97, 98, 97],
    components: { jn: 28, on: 12, yn: 25 },
  },
  {
    id: 's6', name: 'Usmonova Dilnoza', group: 'KI_24-08', hemis: 88, computed: 79, gap: 'declining',
    reason: '3 topshiriq kechikdi',
    signals: [
      { label: 'Kechikkan topshiriqlar', detail: "Oxirgi 3 haftada 3 ta topshiriq muddatdan keyin topshirildi." },
      { label: 'Pasayish trendi', detail: "Haftalik o'rtacha 92 dan 83 ga tushdi." },
    ],
    trend: [92, 91, 92, 93, 92, 91, 92, 90, 88, 86, 84, 83],
    attendance: [95, 96, 94, 95, 96, 95, 94, 93, 90, 88, 87, 86],
    components: { jn: 36, on: 17, yn: 35 },
    diagnostic: 'in_progress',
  },
  {
    id: 's7', name: "G'aniyev Otabek", group: 'KI_24-07', hemis: 74, computed: 73, gap: 'stable', reason: "Signal yo'q", signals: [],
    trend: [73, 74, 74, 75, 74, 73, 74, 74, 75, 74, 74, 74], attendance: [90, 92, 91, 90, 92, 91, 90, 92, 91, 90, 91, 92],
    components: { jn: 30, on: 14, yn: 30 },
  },
  {
    id: 's8', name: 'Sobirova Kamola', group: 'KI_24-08', hemis: 83, computed: 84, verified: 86, gap: 'stable', reason: "Signal yo'q", signals: [],
    trend: [82, 83, 83, 84, 83, 83, 84, 83, 84, 83, 83, 83], attendance: [97, 96, 98, 97, 96, 97, 98, 96, 97, 97, 96, 97],
    components: { jn: 34, on: 16, yn: 33 }, diagnostic: 'done',
  },
  {
    id: 's9', name: 'Nazarov Ulug\'bek', group: 'KI_24-07', hemis: 55, computed: 52, gap: 'stable', reason: "Signal yo'q", signals: [],
    trend: [56, 55, 54, 55, 56, 55, 54, 55, 55, 56, 55, 55], attendance: [78, 80, 76, 79, 77, 80, 78, 76, 79, 78, 77, 79],
    components: { jn: 23, on: 10, yn: 22 },
  },
  {
    id: 's10', name: 'Qodirova Shahnoza', group: 'KI_24-08', hemis: 68, computed: 69, gap: 'stable', reason: "Signal yo'q", signals: [],
    trend: [66, 67, 68, 67, 66, 67, 68, 67, 67, 68, 67, 67], attendance: [88, 90, 89, 88, 90, 89, 88, 90, 89, 88, 89, 90],
    components: { jn: 28, on: 13, yn: 27 },
  },
]

export const flagged = students.filter((s) => s.gap !== 'stable')

export const kpis = {
  students: 214,
  flagged: 9,
  flaggedToday: 2,
  pendingDiagnostics: 3,
  verified: 12,
}

export interface Topic {
  id: string
  name: string
  order: number
  prereq: string[]
}

export const subject = { id: 'prog', name: 'Dasturlash asoslari', teacher: 'R. Hamidov' }

export const topics: Topic[] = [
  { id: 't1', name: "O'zgaruvchilar va turlar", order: 1, prereq: [] },
  { id: 't2', name: 'Shart operatorlari', order: 2, prereq: ['t1'] },
  { id: 't3', name: 'Sikllar', order: 3, prereq: ['t2'] },
  { id: 't4', name: 'Funksiyalar', order: 4, prereq: ['t3'] },
  { id: 't5', name: "Ro'yxatlar", order: 5, prereq: ['t3'] },
  { id: 't6', name: "Lug'atlar", order: 6, prereq: ['t5'] },
  { id: 't7', name: 'Rekursiya', order: 7, prereq: ['t4'] },
  { id: 't8', name: 'Fayllar bilan ishlash', order: 8, prereq: ['t6'] },
  { id: 't9', name: 'OOP asoslari', order: 9, prereq: ['t4', 't6'] },
]

// Verified mastery per student per topic (from official diagnostics). Missing = untested.
export const masteryGrid: Record<string, Record<string, Mastery>> = {
  s1: { t1: 'mastered', t2: 'partial', t3: 'gap', t4: 'gap', t5: 'partial', t6: 'gap', t7: 'gap', t8: 'untested', t9: 'untested' },
  s2: { t1: 'mastered', t2: 'mastered', t3: 'mastered', t4: 'mastered', t5: 'mastered', t6: 'gap', t7: 'partial', t8: 'partial', t9: 'mastered' },
  s3: { t1: 'mastered', t2: 'mastered', t3: 'partial', t4: 'gap', t5: 'partial', t6: 'partial', t7: 'gap', t8: 'untested', t9: 'untested' },
  s4: { t1: 'mastered', t2: 'partial', t3: 'partial', t4: 'gap', t5: 'mastered', t6: 'partial', t7: 'gap', t8: 'gap', t9: 'untested' },
  s5: { t1: 'mastered', t2: 'mastered', t3: 'mastered', t4: 'mastered', t5: 'mastered', t6: 'partial', t7: 'mastered', t8: 'partial', t9: 'partial' },
  s6: { t1: 'mastered', t2: 'mastered', t3: 'mastered', t4: 'partial', t5: 'mastered', t6: 'gap', t7: 'partial', t8: 'gap', t9: 'untested' },
  s7: { t1: 'mastered', t2: 'mastered', t3: 'partial', t4: 'partial', t5: 'mastered', t6: 'gap', t7: 'gap', t8: 'untested', t9: 'untested' },
  s8: { t1: 'mastered', t2: 'mastered', t3: 'mastered', t4: 'mastered', t5: 'mastered', t6: 'gap', t7: 'mastered', t8: 'partial', t9: 'mastered' },
  s9: { t1: 'partial', t2: 'gap', t3: 'gap', t4: 'gap', t5: 'gap', t6: 'gap', t7: 'untested', t8: 'untested', t9: 'untested' },
  s10: { t1: 'mastered', t2: 'mastered', t3: 'partial', t4: 'partial', t5: 'partial', t6: 'gap', t7: 'gap', t8: 'untested', t9: 'untested' },
}

export interface Teacher {
  id: string
  name: string
  subject: string
  style: TeacherStyle | null
  leniencyZ: number
  avgDelta: number // average (their grade − same students' grade elsewhere)
  jnYnGap: number
  spread: number
  accuracy: number | null // correlation with verified mastery
  sample: number
  flags: string[]
}

export const teachers: Teacher[] = [
  { id: 'r1', name: 'R. Hamidov', subject: 'Dasturlash asoslari', style: 'lenient', leniencyZ: 1.6, avgDelta: 9.2, jnYnGap: 21, spread: 6.1, accuracy: 0.41, sample: 52, flags: ['JN shishiriladi', 'Bir xil baho'] },
  { id: 'r2', name: 'D. Ergasheva', subject: 'Diskret tuzilmalar', style: 'strict', leniencyZ: -1.4, avgDelta: -11.3, jnYnGap: 3, spread: 14.8, accuracy: 0.78, sample: 54, flags: [] },
  { id: 'r3', name: 'A. Mirzayev', subject: 'Elektronika va sxemotexnika', style: 'balanced', leniencyZ: 0.2, avgDelta: 1.4, jnYnGap: 6, spread: 12.3, accuracy: 0.72, sample: 49, flags: [] },
  { id: 'r4', name: 'N. Qosimova', subject: 'Xorijiy til', style: 'balanced', leniencyZ: -0.4, avgDelta: -2.6, jnYnGap: 5, spread: 11.1, accuracy: 0.69, sample: 51, flags: [] },
  { id: 'r5', name: 'S. Toshpulatov', subject: "Ma'lumotlar bazasini boshqarish tizimlari", style: null, leniencyZ: 0.9, avgDelta: 5.8, jnYnGap: 9, spread: 9.7, accuracy: null, sample: 11, flags: ["Ma'lumot yetarli emas"] },
]

export interface QuestionTurn {
  topic: string
  kind: 'theory' | 'practice'
  question: string
  transcript: string
  verdict: Mastery
  scores: { label: string; score: number; quote: string }[]
  note?: string
  audioId?: string
  feedback?: string
}

export const sampleInterview: QuestionTurn[] = [
  {
    topic: 'Funksiyalar', kind: 'theory',
    question: 'Funksiya nima va nega dasturda funksiyalardan foydalanamiz?',
    transcript: "Funksiya bu kodning nomlangan bo'lagi, uni bir necha marta chaqirish mumkin. Bir xil kodni qayta yozmaslik uchun ishlatamiz, va parametr orqali har safar har xil qiymat berish mumkin.",
    verdict: 'mastered',
    scores: [
      { label: "To'g'rilik", score: 4, quote: "kodning nomlangan bo'lagi, uni bir necha marta chaqirish mumkin" },
      { label: 'Chuqurlik', score: 3, quote: 'parametr orqali har safar har xil qiymat berish mumkin' },
      { label: 'Qo\'llay olish', score: 3, quote: 'bir xil kodni qayta yozmaslik uchun' },
      { label: 'Mustaqil fikrlash', score: 4, quote: "o'z so'zi bilan tushuntirdi" },
    ],
  },
  {
    topic: 'Rekursiya', kind: 'practice',
    question: "Faktorialni rekursiya bilan hisoblaydigan funksiya qanday ishlaydi? To'xtash sharti nima uchun kerak?",
    transcript: "Funksiya o'zini o'zi chaqiradi, n ni n minus birga ko'paytiradi... to'xtash shartini aniq bilmayman, menimcha n nolga teng bo'lganda.",
    verdict: 'partial',
    scores: [
      { label: "To'g'rilik", score: 2, quote: "o'zini o'zi chaqiradi, n ni n minus birga ko'paytiradi" },
      { label: 'Chuqurlik', score: 1, quote: 'to\'xtash shartini aniq bilmayman' },
      { label: 'Qo\'llay olish', score: 2, quote: 'n nolga teng bo\'lganda' },
      { label: 'Mustaqil fikrlash', score: 3, quote: 'taxminini asoslashga urindi' },
    ],
    note: "AI oldingi mavzuga tushdi: Rekursiya Funksiyalarga tayanadi — Funksiyalar mustahkam, demak bo'shliq Rekursiyaning o'zida.",
  },
  {
    topic: "Lug'atlar", kind: 'practice',
    question: "Talabalar ismi va bahosini saqlash uchun qaysi tuzilmadan foydalanasiz va nega?",
    transcript: "Ro'yxatdan foydalanaman, ikkita ro'yxat qilaman, birida ism, birida baho.",
    verdict: 'gap',
    scores: [
      { label: "To'g'rilik", score: 1, quote: "ikkita ro'yxat qilaman" },
      { label: 'Chuqurlik', score: 1, quote: "birida ism, birida baho" },
      { label: 'Qo\'llay olish', score: 1, quote: "lug'at kalit-qiymat juftligi tilga olinmadi" },
      { label: 'Mustaqil fikrlash', score: 2, quote: "o'z yechimini taklif qildi" },
    ],
  },
]

export const sampleResult = {
  studentId: 's2',
  date: '14-dekabr, 2026',
  subject: 'Dasturlash asoslari',
  verified: 81,
  hemis: 58,
  theory: 84,
  practice: 77,
  rootGap: { topic: "Lug'atlar", blocks: 'Fayllar bilan ishlash' },
  explanation:
    "HEMIS bahosi past, chunki umumiy ballga Diskret tuzilmalar (qattiqqo'l baholovchi, −11) va gumanitar fanlar kuchli ta'sir qilgan. Intervyuda talaba dasturlash mavzularini o'z so'zi bilan, misollar bilan tushuntirdi: 9 mavzudan 6 tasi tasdiqlandi. Asosiy bo'shliq — Lug'atlar: talaba kalit-qiymat tuzilmasini bilmaydi va bu Fayllar mavzusini ham qiyinlashtiradi.",
  plan: [
    { topic: "Lug'atlar", why: "Ildiz bo'shliq: Fayllar mavzusi shunga tayanadi", how: "Kalit-qiymat tuzilmasi bo'yicha 5 ta amaliy mashq, kurator bilan 1 suhbat", weeks: 1 },
    { topic: 'Rekursiya', why: "Qisman: to'xtash sharti tushunilmagan", how: "To'xtash sharti bilan 3 ta masala, qadamma-qadam chaqiruvlar jadvalini chizish", weeks: 1 },
    { topic: 'Fayllar bilan ishlash', why: "Lug'atlardan keyin ochiladi", how: "CSV o'qish va lug'atga yuklash bo'yicha mini-loyiha", weeks: 2 },
  ],
}

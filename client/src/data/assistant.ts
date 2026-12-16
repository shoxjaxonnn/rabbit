import { sampleResult, type Student } from './mock'

export const SUGGESTIONS = [
  'Shu talaba uchun individual reja tayyorla',
  'Nega bu talaba pasaydi?',
  '2 haftalik qisqa reja',
] as const

export const FAKE_TRANSCRIPT = 'Shu talaba uchun individual reja tayyorla'

export interface PlanStep {
  topic: string
  why: string
  how: string
  weeks: number
}

export function buildPlan(): PlanStep[] {
  return sampleResult.plan.map((p) => ({ ...p }))
}

export function wantsPlan(prompt: string): boolean {
  return prompt.toLowerCase().includes('reja')
}

export function explainStudent(s: Student): string {
  if (s.signals.length === 0) {
    return `${s.name} bo'yicha hozircha tafovut signali topilmadi: HEMIS bahosi (${s.hemis}) va hisoblangan baho (${s.computed}) bir-biriga yaqin. Davomat va haftalik o'rtacha barqaror, qo'shimcha chora talab qilinmaydi.`
  }
  const parts = s.signals.map((g) => `${g.label.toLowerCase()} — ${g.detail}`).join(' ')
  const diff = s.computed - s.hemis
  const tail = diff < 0
    ? "Bu holat talabaning aybi emas: baho tizimidagi nomuvofiqlik ham sabab bo'lishi mumkin. Aniq xulosa uchun qisqa diagnostika tavsiya etiladi."
    : diff > 0
      ? "Talaba HEMIS bahosidan ko'ra kuchliroq bilim ko'rsatayotgan bo'lishi mumkin. Diagnostika buni tasdiqlashga yordam beradi."
      : "Sababni aniqlash uchun qisqa diagnostika va kurator bilan suhbat foydali bo'ladi."
  return `${s.name} uchun asosiy kuzatuvlar: ${parts} ${tail}`
}

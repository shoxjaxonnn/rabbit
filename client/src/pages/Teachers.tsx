import { ChevronDown, ChevronRight, Lock } from 'lucide-react'
import { Fragment, useState } from 'react'
import { Card, PageHeader, StylePill, cx } from '../components/ui'
import { teachers, type Teacher } from '../data/mock'

const MIN_SAMPLE = 15

function signed(v: number, digits = 1) {
  return `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(digits)}`
}

function ZBar({ z }: { z: number }) {
  const clamped = Math.max(-2, Math.min(2, z))
  const w = (Math.abs(clamped) / 2) * 50
  return (
    <div className="flex items-center gap-2">
      <div className="relative h-2 w-24 rounded-full bg-line-soft" role="img" aria-label={`Yumshoqlik indeksi ${signed(z)}`}>
        <span className="absolute left-1/2 top-[-2px] h-3 w-px bg-ink-3" />
        <span
          className={cx('absolute top-0 h-2 rounded-full', z >= 0 ? 'bg-decline' : 'bg-accent')}
          style={z >= 0 ? { left: '50%', width: `${w}%` } : { right: '50%', width: `${w}%` }}
        />
      </div>
      <span className="tnum w-9 text-[13px] text-ink">{signed(z)}</span>
    </div>
  )
}

function explain(t: Teacher): { why: string; effect: string } {
  if (t.sample < MIN_SAMPLE) {
    return {
      why: `Namuna hajmi ${t.sample} ta — ishonchli xulosa uchun kamida ${MIN_SAMPLE} ta kerak. Hozircha uslub aniqlanmagan.`,
      effect: "Talabalar hisoblangan balliga tuzatish qo'llanmaydi.",
    }
  }
  const d = Math.abs(t.avgDelta).toFixed(1).replace('.', ',')
  const dir = t.avgDelta > 0 ? 'yuqori' : 'past'
  const adj = Math.round(t.avgDelta)
  if (t.style === 'balanced') {
    return {
      why: `Bu o'qituvchi talabalarga ularning boshqa fanlardagi bahosidan o'rtacha ${d} ball ${dir} baho qo'yadi — bu me'yor doirasida.`,
      effect: "Talabalar hisoblangan balliga tuzatish qo'llanmaydi.",
    }
  }
  return {
    why: `Bu o'qituvchi talabalarga ularning boshqa fanlardagi bahosidan o'rtacha ${d} ball ${dir} baho qo'yadi.${t.jnYnGap >= 15 ? ` Joriy va yakuniy nazorat orasidagi farq ${t.jnYnGap} ball.` : ''}`,
    effect: `Talabalar hisoblangan balliga ${adj > 0 ? '−' : '+'}${Math.abs(adj)} tuzatish qo'llanadi.`,
  }
}

export default function Teachers() {
  const [open, setOpen] = useState<string | null>(null)
  const heads = ["O'qituvchi", 'Fan', 'Uslub', 'Yumshoqlik indeksi (z)', "O'rtacha farq", 'JN↔YN farq', 'Tarqoqlik', 'Aniqlik', 'Belgilar', 'Namuna']

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="O'qituvchilar baholash uslubi"
        sub={<span className="inline-flex items-center gap-1.5"><Lock size={13} /> Faqat dekan ko'radi</span>}
      />

      <p className="max-w-3xl text-[13.5px] leading-relaxed text-ink-2">
        Uslub o'qituvchining baholarini xuddi shu talabalarning boshqa o'qituvchilardan olgan baholari bilan solishtirish orqali aniqlanadi. Bu o'qituvchi sifatining bahosi emas, faqat baholash odatini tushunish va talaba ballini adolatli hisoblash uchun kerak.
      </p>

      <Card pad={false}>
        <div className="overflow-x-auto">
          <table className="w-full text-[13.5px]">
            <thead>
              <tr className="border-b border-line-soft text-left bg-ground/70 text-[12.5px] text-ink-2">
                <th className="w-8 py-2.5 pl-4" />
                {heads.map((h, i) => (
                  <th key={h} className={cx('py-2.5 pr-4 font-semibold', i === 9 && 'pr-5')}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {teachers.map((t) => {
                const isOpen = open === t.id
                const low = t.sample < MIN_SAMPLE
                const ex = explain(t)
                return (
                  <Fragment key={t.id}>
                    <tr
                      className={cx('cursor-pointer border-b border-line-soft hover:bg-ground/70', isOpen && 'bg-ground/70')}
                      onClick={() => setOpen(isOpen ? null : t.id)}
                    >
                      <td className="py-3 pl-4 text-ink-3">
                        <button aria-expanded={isOpen} aria-label="Batafsil" className="rounded p-0.5 hover:text-ink">
                          {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                        </button>
                      </td>
                      <td className="py-3 pr-4 font-medium text-ink">{t.name}</td>
                      <td className="py-3 pr-4 text-ink-2">{t.subject}</td>
                      <td className="py-3 pr-4"><StylePill s={t.style} /></td>
                      <td className="py-3 pr-4"><ZBar z={t.leniencyZ} /></td>
                      <td className="tnum py-3 pr-4">{signed(t.avgDelta)} ball</td>
                      <td className="tnum py-3 pr-4">{t.jnYnGap}</td>
                      <td className="tnum py-3 pr-4">{t.spread.toFixed(1)}</td>
                      <td className="tnum py-3 pr-4">{t.accuracy === null ? '—' : t.accuracy.toFixed(2)}</td>
                      <td className="py-3 pr-4">
                        <div className="flex flex-wrap gap-1">
                          {t.flags.length === 0 ? <span className="text-ink-3">—</span> : t.flags.map((f) => (
                            <span key={f} className="rounded-full bg-line-soft px-2 py-0.5 text-[12px] font-medium text-ink-2">{f}</span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 pr-5">
                        {low ? <span className="text-[12.5px] text-ink-3">Ma'lumot yetarli emas</span> : <span className="tnum">{t.sample}</span>}
                      </td>
                    </tr>
                    {isOpen && (
                      <tr className="border-b border-line-soft last:border-0">
                        <td colSpan={11} className="bg-ground/50 px-5 py-4">
                          <div className="grid max-w-4xl grid-cols-2 gap-6 pl-7">
                            <div>
                              <h3 className="text-[13px] font-semibold text-ink">Nega shunday baholandi</h3>
                              <p className="mt-1 text-[13.5px] leading-relaxed text-ink-2">{ex.why}</p>
                            </div>
                            <div>
                              <h3 className="text-[13px] font-semibold text-ink">Talabalarga ta'siri</h3>
                              <p className="mt-1 text-[13.5px] leading-relaxed text-ink-2">{ex.effect}</p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                )
              })}
              {teachers.length === 0 && (
                <tr><td colSpan={11} className="px-5 py-10 text-center text-ink-3">O'qituvchilar topilmadi.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

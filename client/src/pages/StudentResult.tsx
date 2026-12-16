import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ChevronDown, ChevronLeft, Target } from 'lucide-react'
import { Card, MasteryPill, cx } from '../components/ui'
import { topics } from '../data/mock'
import { useResultData } from '../lib/useResult'

const WHY: Record<string, string> = {
  gap: "Hali tushunchani to'liq o'zlashtirmagansiz",
  partial: "Asosiy g'oya bor, tafsilotlarni mustahkamlash kerak",
}

function Bar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between text-[13.5px]">
        <span className="text-ink-2">{label}</span>
        <span className="tnum font-semibold text-ink">{value}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-line-soft">
        <div className="h-full rounded-full bg-verified" style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}

export default function StudentResult() {
  const [open, setOpen] = useState(false)
  const [openQ, setOpenQ] = useState<number | null>(null)
  const [params] = useSearchParams()
  const { sampleResult, sampleInterview, grid, live } = useResultData('s2', params.get('id'))
  const strong = topics.filter((t) => grid[t.id] === 'mastered')
  const work = topics.filter((t) => grid[t.id] === 'gap' || grid[t.id] === 'partial')

  return (
    <div className="flex flex-col gap-5 px-4 pb-10 pt-4">
      <Link to="/me" className="inline-flex min-h-[44px] items-center gap-1 self-start text-[14px] text-ink-2">
        <ChevronLeft size={18} aria-hidden /> Bosh sahifa
      </Link>

      <header>
        <h1 className="text-[22px] font-semibold tracking-tight text-ink">{sampleResult.subject}</h1>
        <p className="mt-1 text-[13.5px] text-ink-3">{sampleResult.date} · {live ? "AI intervyu natijasi" : "Namuna natija"}</p>
      </header>

      <Card>
        <div className="flex items-end gap-5">
          <div>
            <div className="text-[13.5px] text-ink-3">Tasdiqlangan o'zlashtirish</div>
            <div className="tnum text-[56px] font-semibold leading-none tracking-tight text-verified">{sampleResult.verified}</div>
          </div>
          <div className="pb-1">
            <div className="text-[13px] text-ink-3">HEMIS</div>
            <div className="tnum text-[24px] font-semibold text-ink-2">{sampleResult.hemis}</div>
          </div>
        </div>
        <div className="mt-5 flex flex-col gap-3">
          <Bar label="Nazariya" value={sampleResult.theory} />
          <Bar label="Amaliyot" value={sampleResult.practice} />
        </div>
      </Card>

      <Card title="Kuchli tomonlaringiz">
        <ul className="flex flex-wrap gap-2">
          {strong.map((t) => (
            <li key={t.id} className="rounded-full bg-verified-soft px-3 py-1.5 text-[13.5px] font-medium text-verified">{t.name}</li>
          ))}
        </ul>
      </Card>

      <Card title="Ustida ishlash kerak" pad={false}>
        <ul className="divide-y divide-line-soft">
          {work.map((t) => (
            <li key={t.id} className="flex items-start gap-3 px-5 py-3">
              <div className="min-w-0 flex-1">
                <div className="text-[14.5px] font-medium text-ink">{t.name}</div>
                <div className="text-[13px] text-ink-3">{WHY[grid[t.id]]}</div>
              </div>
              <MasteryPill m={grid[t.id]} />
            </li>
          ))}
        </ul>
      </Card>

      <div className="flex items-start gap-3 rounded-xl border border-line bg-gap-soft p-4">
        <Target size={20} className="mt-0.5 shrink-0 text-gap" aria-hidden />
        <p className="text-[14px] text-ink">
          Asosiy bo'shliq: <b>{sampleResult.rootGap.topic}</b>. Shu mavzu mustahkamlansa, <b>{sampleResult.rootGap.blocks}</b> ham osonlashadi.
        </p>
      </div>

      <Card title="Natija qanday chiqdi">
        <p className="text-[14px] leading-relaxed text-ink-2">{sampleResult.explanation}</p>
      </Card>

      <Card title="Shaxsiy reja">
        <ol className="flex flex-col gap-4">
          {sampleResult.plan.map((p, i) => (
            <li key={`${i}-${p.topic}`} className="flex gap-3">
              <span className="tnum flex size-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[13px] font-semibold text-accent">{i + 1}</span>
              <div>
                <div className="text-[14.5px] font-medium text-ink">{p.topic} <span className="tnum font-normal text-ink-3">· {p.weeks} hafta</span></div>
                <div className="mt-0.5 text-[13.5px] text-ink-2">{p.how}</div>
              </div>
            </li>
          ))}
        </ol>
      </Card>

      <section className="rounded-xl border border-line bg-surface">
        <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex min-h-[52px] w-full items-center gap-3 px-5 py-3 text-left">
          <h2 className="flex-1 text-[14.5px] font-semibold text-ink">Javoblaringiz va baholash</h2>
          <ChevronDown size={18} className={cx('text-ink-3 transition-transform', open && 'rotate-180')} aria-hidden />
        </button>
        {open && (
          <ul className="divide-y divide-line-soft border-t border-line-soft">
            {sampleInterview.map((q, i) => (
              <li key={i} className="px-5 py-3">
                <button onClick={() => setOpenQ(openQ === i ? null : i)} aria-expanded={openQ === i} className="flex min-h-[44px] w-full items-start gap-2 text-left">
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] font-medium text-ink">{q.question}</div>
                    <div className="mt-1.5"><MasteryPill m={q.verdict} /></div>
                  </div>
                  <ChevronDown size={16} className={cx('mt-1 shrink-0 text-ink-3 transition-transform', openQ === i && 'rotate-180')} aria-hidden />
                </button>
                {openQ === i && (
                  <div className="mt-2 flex flex-col gap-3">
                    <p className="rounded-lg bg-ground px-3 py-2.5 text-[13.5px] leading-relaxed text-ink-2">{q.transcript}</p>
                    <ul className="flex flex-col gap-2.5">
                      {q.scores.map((s) => (
                        <li key={s.label}>
                          <div className="flex items-baseline justify-between text-[13.5px]">
                            <span className="font-medium text-ink">{s.label}</span>
                            <span className="tnum font-semibold text-ink">{s.score} / 4</span>
                          </div>
                          <p className="text-[13px] italic text-ink-3">"{s.quote}"</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

import { Check, ChevronRight, ClipboardCheck, SearchX } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import AiAssistant from '../components/AiAssistant'
import { Button, Card, Delta, GapPill, MasteryPill, cx } from '../components/ui'
import { masteryGrid, students, subject, topics, type Student } from '../data/mock'

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[12.5px] text-ink-3">{label}</div>
      <div className="tnum mt-0.5 text-[20px] font-semibold tracking-tight text-ink">{children}</div>
    </div>
  )
}

function Bar({ label, value, max = 100, note }: { label: string; value: number; max?: number; note?: string }) {
  return (
    <div className="grid grid-cols-[88px_minmax(0,1fr)_72px] items-center gap-3 text-[13px]">
      <span className="text-ink-2">{label}</span>
      <div className="h-2 rounded-full bg-line-soft">
        <div data-bar className="h-2 rounded-full bg-accent" style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
      </div>
      {note ? <span className="text-right text-[12px] text-ink-3">{note}</span> : <span className="tnum text-right font-semibold text-ink">{value}{max !== 100 && <span className="font-normal text-ink-3"> / {max}</span>}</span>}
    </div>
  )
}

function findOnset(s: Student): number | null {
  if (s.gap !== 'declining') return null
  const base = s.trend.slice(0, 4).reduce((a, b) => a + b, 0) / 4
  const i = s.trend.findIndex((v, idx) => idx >= 4 && v <= base - 4)
  return i === -1 ? null : i
}

function TrendChart({ s }: { s: Student }) {
  const W = 560, H = 190, L = 34, R = 12, T = 12, B = 26
  const lo = 40, hi = 100
  const x = (i: number) => L + (i * (W - L - R)) / 11
  const y = (v: number) => T + ((hi - v) / (hi - lo)) * (H - T - B)
  const path = (d: number[]) => d.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ')
  const onset = findOnset(s)
  return (
    <div>
      <div className="mb-2 flex items-center gap-4 text-[12.5px] text-ink-2">
        <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4 rounded bg-accent" /> Haftalik o'rtacha</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4 rounded border-t-2 border-dashed border-ink-3" /> Davomat, %</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="12 haftalik dinamika grafigi">
        {[40, 60, 80, 100].map((g) => (
          <g key={g}>
            <line x1={L} x2={W - R} y1={y(g)} y2={y(g)} stroke="var(--color-line-soft)" />
            <text x={L - 6} y={y(g) + 4} textAnchor="end" fontSize="10.5" fill="var(--color-ink-3)" className="tnum">{g}</text>
          </g>
        ))}
        {s.trend.map((_, i) => (
          <text key={i} x={x(i)} y={H - 8} textAnchor="middle" fontSize="10.5" fill="var(--color-ink-3)" className="tnum">{i + 1}</text>
        ))}
        {onset !== null && (
          <g>
            <line x1={x(onset)} x2={x(onset)} y1={T} y2={H - B} stroke="var(--color-gap)" strokeDasharray="3 3" />
            <text x={x(onset) - 5} y={T + 10} textAnchor="end" fontSize="11" fontWeight="600" fill="var(--color-gap)">Pasayish boshlandi</text>
          </g>
        )}
        <path d={path(s.attendance)} fill="none" stroke="var(--color-ink-3)" strokeWidth="1.75" strokeDasharray="4 3" strokeLinejoin="round" />
        <path d={path(s.trend)} fill="none" stroke="var(--color-accent)" strokeWidth="2.25" strokeLinejoin="round" strokeLinecap="round" />
        {s.trend.map((v, i) => (
          <circle key={i} cx={x(i)} cy={y(v)} r={i === onset ? 4 : 2.5} fill={i === onset ? 'var(--color-gap)' : 'var(--color-accent)'} />
        ))}
      </svg>
    </div>
  )
}

export default function StudentProfile() {
  const { id } = useParams()
  const nav = useNavigate()
  const s = students.find((x) => x.id === id) ?? students[1]
  const [assigned, setAssigned] = useState<Record<string, boolean>>({})
  const isAssigned = !!assigned[s.id]
  const grid = masteryGrid[s.id] ?? {}
  const topicName = (tid: string) => topics.find((t) => t.id === tid)?.name ?? tid

  return (
    <div className="flex flex-col gap-6">
      <div>
        <nav className="flex items-center gap-1 text-[13px] text-ink-3" aria-label="Yo'l">
          <Link to="/staff/students" className={cx('rounded hover:text-ink hover:underline underline-offset-2', FOCUS)}>Talabalar</Link>
          <ChevronRight size={13} />
          <span className="text-ink-2">{s.name}</span>
        </nav>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1 className="text-[28px] font-bold tracking-tight text-ink">{s.name}</h1>
          <span className="text-[13.5px] text-ink-3">{s.group}</span>
          <GapPill gap={s.gap} />
          <div className="ml-auto flex items-center gap-2">
            {isAssigned ? (
              <>
                <span className="text-[12.5px] text-ink-3" role="status">Talabaga bildirishnoma yuborildi.</span>
                <Button disabled><Check size={15} /> Tayinlandi</Button>
              </>
            ) : s.diagnostic === 'assigned' || s.diagnostic === 'in_progress' ? (
              <Button disabled><Check size={15} /> Tayinlandi</Button>
            ) : (
              <Button className={FOCUS} onClick={() => setAssigned((a) => ({ ...a, [s.id]: true }))}>
                <ClipboardCheck size={15} /> Diagnostika tayinlash
              </Button>
            )}
            {s.diagnostic === 'done' && (
              <Button variant="secondary" className={FOCUS} onClick={() => nav(`/staff/results/${s.resultId ?? 'latest'}`)}>Natijani ko'rish</Button>
            )}
          </div>
        </div>
        <div className="mt-4 grid grid-cols-4 gap-4 rounded-2xl border border-line bg-surface p-5">
          <Stat label="HEMIS">{s.hemis}</Stat>
          <Stat label="Hisoblangan">{s.computed}</Stat>
          <Stat label="Tasdiqlangan">
            {s.verified ?? (
              <span className="flex items-baseline gap-2">—<span className="text-[12px] font-normal tracking-normal text-ink-3">Diagnostika o'tkazilmagan</span></span>
            )}
          </Stat>
          <Stat label="Farq"><Delta value={s.computed - s.hemis} /></Stat>
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_400px] items-start gap-5">
        <div className="flex flex-col gap-5">
          <Card title="Signallar — nega belgilandi">
            {s.signals.length === 0 ? (
              <div className="flex items-center gap-3 rounded-lg bg-ground px-4 py-5 text-[13.5px] text-ink-2">
                <SearchX size={18} className="shrink-0 text-ink-3" />
                Bu talaba bo'yicha signal topilmadi. Baho va davomat ko'rsatkichlari o'zaro mos.
              </div>
            ) : (
              <ul className="flex flex-col divide-y divide-line-soft">
                {s.signals.map((g) => (
                  <li key={g.label} className="py-2.5 first:pt-0 last:pb-0">
                    <div className="text-[13.5px] font-semibold text-ink">{g.label}</div>
                    <p className="mt-0.5 text-[13px] text-ink-2">{g.detail}</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Baho komponentlari">
            <div className="flex flex-col gap-3">
              <Bar label="JN (joriy)" value={s.components.jn} max={40} />
              <Bar label="ON (oraliq)" value={s.components.on} max={20} />
              <Bar label="YN (yakuniy)" value={s.components.yn} max={40} note={s.components.yn === 0 ? "hali yo'q" : undefined} />
            </div>
          </Card>

          <Card title="Dinamika (12 hafta)">
            <TrendChart s={s} />
          </Card>

          <Card title={`Mavzular bo'yicha o'zlashtirish — ${subject.name}`} pad={false}>
            <ul>
              {[...topics].sort((a, b) => a.order - b.order).map((t) => (
                <li key={t.id} className="flex items-center gap-3 border-b border-line-soft px-5 py-2.5 last:border-0">
                  <span className="tnum w-5 text-[12.5px] text-ink-3">{t.order}</span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13.5px] font-medium text-ink">{t.name}</div>
                    {t.prereq.length > 0 && (
                      <div className="text-[12px] text-ink-3">Oldingi mavzu: {t.prereq.map(topicName).join(', ')}</div>
                    )}
                  </div>
                  <MasteryPill m={grid[t.id] ?? 'untested'} />
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="sticky top-[124px]">
          <AiAssistant key={s.id} student={s} />
        </div>
      </div>
    </div>
  )
}

import {
  AlertTriangle, ArrowDownRight, ArrowUpRight, AudioLines, CalendarDays, Check, ChevronDown, ChevronRight,
  ClipboardPlus, Download, Radar, Search, TrendingUp, Users,
} from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import GapScatter from '../components/GapScatter'
import Spark from '../components/Spark'
import { cx } from '../components/ui'
import { GAP_LABEL, kpis, students, topics, masteryGrid, type GapType, type Student } from '../data/mock'
import { pop } from '../lib/anim'

const KPIS = [
  { label: 'Kuzatuvdagi talabalar', value: kpis.students, icon: Users, tone: 'text-accent bg-accent-soft', color: '#2563eb', data: [180, 186, 184, 192, 190, 198, 203, 201, 207, 210, 214],
    foot: <><span className="size-1.5 rounded-full bg-verified" /> HEMIS bilan sinxronlangan</> },
  { label: 'Yashirin salohiyat', value: 4, icon: TrendingUp, tone: 'text-hidden bg-hidden-soft', color: '#0d9488', data: [1, 1, 2, 1, 2, 2, 3, 2, 3, 4, 4],
    foot: <><ArrowUpRight size={13} className="text-hidden" /><b className="font-semibold text-hidden">+2</b> o'tgan oyga nisbatan</> },
  { label: "Yashirin bo'shliq", value: 5, icon: AlertTriangle, tone: 'text-decline bg-decline-soft', color: '#d97706', data: [3, 4, 3, 5, 4, 6, 5, 4, 6, 5, 5],
    foot: <>Tayanch mavzularda uzilish bor</> },
  { label: 'AI diagnostikalar', value: kpis.verified, icon: AudioLines, tone: 'text-violet-600 bg-violet-50', color: '#7c3aed', data: [0, 1, 1, 2, 3, 3, 5, 6, 8, 10, 12],
    foot: <><b className="font-semibold text-violet-600">{kpis.pendingDiagnostics} ta</b> natija kutilmoqda</> },
]

const CHIP_DOT: Record<GapType, string> = { hidden: 'bg-hidden', inflated: 'bg-gap', declining: 'bg-decline', stable: 'bg-ink-3' }
const AVATAR = ['bg-accent-soft text-accent', 'bg-hidden-soft text-hidden', 'bg-decline-soft text-decline', 'bg-violet-50 text-violet-600']
const initials = (n: string) => n.split(' ').map((w) => w[0]).join('').slice(0, 2)

function DeltaPill({ d }: { d: number }) {
  const small = Math.abs(d) < 5
  const Icon = d >= 0 ? ArrowUpRight : ArrowDownRight
  return (
    <span className={cx('tnum inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12.5px] font-semibold',
      small ? 'bg-accent-soft text-accent' : d > 0 ? 'bg-hidden-soft text-hidden' : 'bg-decline-soft text-decline')}>
      <Icon size={14} strokeWidth={2.4} /> {d > 0 ? '+' : '−'}{Math.abs(d)}
    </span>
  )
}

function Meter({ v, tone }: { v: number; tone: 'gray' | 'blue' }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className={cx('tnum w-7 text-[13.5px] font-semibold', tone === 'blue' ? 'text-accent' : 'text-ink')}>{v}</span>
      <span className="h-1.5 w-20 overflow-hidden rounded-full bg-line-soft">
        <span data-bar className={cx('block h-full rounded-full', tone === 'blue' ? 'bg-accent' : 'bg-ink-3/60')} style={{ width: `${v}%` }} />
      </span>
    </div>
  )
}

export default function Dashboard() {
  const nav = useNavigate()
  const root = useRef<HTMLDivElement>(null)
  const [filter, setFilter] = useState<GapType | 'all'>('all')
  const [q, setQ] = useState('')
  const [assigned, setAssigned] = useState<Record<string, boolean>>({})

  const flaggedAll = useMemo(() => students.filter((s) => s.gap !== 'stable'), [])
  const rows = useMemo(
    () => flaggedAll
      .filter((s) => filter === 'all' || s.gap === filter)
      .filter((s) => !q || `${s.name} ${s.group}`.toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => Math.abs(b.computed - b.hemis) - Math.abs(a.computed - a.hemis)),
    [filter, q, flaggedAll],
  )
  const count = (g: GapType) => flaggedAll.filter((s) => s.gap === g).length

  // Topics where the most students have a verified gap.
  const weakTopics = useMemo(() => topics.map((t) => {
    const vals = Object.values(masteryGrid).map((m) => m[t.id])
    const tested = vals.filter((v) => v && v !== 'untested').length
    const gaps = vals.filter((v) => v === 'gap').length
    return { ...t, pct: tested ? Math.round((gaps / tested) * 100) : 0 }
  }).sort((a, b) => b.pct - a.pct).slice(0, 5), [])

  const assign = (s: Student, el: HTMLElement) => { setAssigned((a) => ({ ...a, [s.id]: true })); pop(el) }

  return (
    <div ref={root} className="flex flex-col gap-6">
      <div data-reveal className="flex flex-wrap items-center gap-3">
        <h1 className="text-[30px] font-bold tracking-tight text-ink">Dekanat paneli</h1>
        <div className="ml-auto flex items-center gap-2">
          <button className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-[13.5px] font-semibold text-ink hover:bg-ground">
            <CalendarDays size={16} /> 2026/27 o'quv yili <ChevronDown size={15} className="text-ink-3" />
          </button>
          <button className="inline-flex h-11 items-center gap-2 rounded-xl bg-accent px-4 text-[13.5px] font-semibold text-white shadow-[0_4px_14px_rgba(37,99,235,.3)] transition-colors hover:bg-accent-hover">
            <Download size={16} /> Eksport
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {KPIS.map((k) => (
          <div key={k.label} data-reveal className="group rounded-2xl border border-line bg-surface p-5 transition-shadow hover:shadow-[0_8px_24px_rgba(16,24,40,.06)]">
            <div className="flex items-center gap-3">
              <span className={cx('grid size-9 place-items-center rounded-xl', k.tone)}><k.icon size={18} /></span>
              <span className="text-[14.5px] font-semibold text-ink">{k.label}</span>
            </div>
            <div className="mt-4 flex items-end justify-between gap-2">
              <span data-count={k.value} className="tnum text-[34px] font-bold leading-none tracking-tight text-ink">{k.value.toLocaleString('uz-UZ')}</span>
              <Spark data={k.data} color={k.color} />
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-[12.5px] text-ink-3">{k.foot}</div>
          </div>
        ))}
      </div>

      <section data-reveal className="overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="flex flex-wrap items-center gap-3 px-6 pt-5">
          <h2 className="flex items-center gap-2 text-[19px] font-bold tracking-tight text-ink"><Radar size={20} className="text-accent" /> Tafovut signallari</h2>
          <div className="relative ml-auto">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Talaba yoki guruhni izlash"
              className="h-10 w-72 rounded-xl border border-line bg-surface pl-10 pr-3 text-[13.5px] placeholder:text-ink-3 focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/10"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2 px-6 pb-4 pt-4">
          {(['all', 'hidden', 'inflated', 'declining'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cx('inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-[13px] font-semibold transition-all',
                filter === f ? 'border-accent bg-accent text-white shadow-[0_2px_8px_rgba(37,99,235,.3)]' : 'border-line bg-surface text-ink-2 hover:border-ink-3/40 hover:text-ink')}
            >
              {f !== 'all' && <span className={cx('size-2 rounded-full', filter === f ? 'bg-white' : CHIP_DOT[f])} />}
              {f === 'all' ? 'Barchasi' : GAP_LABEL[f]}
              <span className={cx('tnum text-[12px]', filter === f ? 'text-white/80' : 'text-ink-3')}>{f === 'all' ? flaggedAll.length : count(f)}</span>
            </button>
          ))}
        </div>
        <table className="w-full text-[13.5px]">
          <thead>
            <tr className="border-y border-line-soft bg-ground/70 text-left text-[12.5px] text-ink-2">
              <th className="py-3 pl-6 font-semibold">Talaba / Guruh</th>
              <th className="py-3 font-semibold">HEMIS bahosi</th>
              <th className="py-3 font-semibold">Tasdiqlangan o'zlashtirish</th>
              <th className="py-3 font-semibold">Tafovut</th>
              <th className="py-3 font-semibold">Nima uchun?</th>
              <th className="py-3 font-semibold">Amal</th>
              <th className="py-3 pr-5" />
            </tr>
          </thead>
          <tbody>
            {rows.map((s, i) => {
              const done = s.diagnostic === 'done'
              const isAssigned = assigned[s.id] || s.diagnostic === 'assigned' || s.diagnostic === 'in_progress'
              return (
                <tr key={s.id} data-reveal onClick={() => nav(`/staff/students/${s.id}`)} className="group cursor-pointer border-b border-line-soft transition-colors last:border-0 hover:bg-accent-soft/40">
                  <td className="py-3.5 pl-6">
                    <div className="flex items-center gap-3">
                      <span className={cx('grid size-10 shrink-0 place-items-center rounded-full text-[13px] font-bold', AVATAR[i % AVATAR.length])}>{initials(s.name)}</span>
                      <div>
                        <div className="whitespace-nowrap text-[14px] font-semibold text-ink">{s.name}</div>
                        <div className="text-[12.5px] text-ink-3">{s.group}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5"><Meter v={s.hemis} tone="gray" /></td>
                  <td className="py-3.5"><Meter v={s.verified ?? s.computed} tone="blue" /></td>
                  <td className="py-3.5"><DeltaPill d={(s.verified ?? s.computed) - s.hemis} /></td>
                  <td className="max-w-[260px] py-3.5 pr-4 text-[13px] leading-snug text-ink-2">{s.reason}</td>
                  <td className="py-3.5" onClick={(e) => e.stopPropagation()}>
                    {done ? (
                      <button onClick={() => nav(`/staff/results/${s.resultId ?? 'latest'}`)} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-verified/30 bg-verified-soft px-3 text-[13px] font-semibold text-verified hover:border-verified/60">
                        <Check size={15} /> Natijani ko'rish
                      </button>
                    ) : isAssigned ? (
                      <span className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-line-soft px-3 text-[13px] font-semibold text-ink-3"><Check size={15} /> Tayinlangan</span>
                    ) : (
                      <button onClick={(e) => assign(s, e.currentTarget)} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-accent/30 bg-surface px-3 text-[13px] font-semibold text-accent transition-colors hover:border-accent hover:bg-accent-soft">
                        <ClipboardPlus size={15} /> Diagnostika tayinlash
                      </button>
                    )}
                  </td>
                  <td className="py-3.5 pr-5 text-right"><ChevronRight size={18} className="inline text-ink-3 transition-transform group-hover:translate-x-1 group-hover:text-accent" /></td>
                </tr>
              )
            })}
            {rows.length === 0 && (
              <tr><td colSpan={7} className="px-6 py-12 text-center text-ink-3">Mos talaba topilmadi.</td></tr>
            )}
          </tbody>
        </table>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
        <section data-reveal className="rounded-2xl border border-line bg-surface p-6">
          <h2 className="text-[17px] font-bold tracking-tight text-ink">Eng ko'p bo'shliq bor mavzular</h2>
          <p className="mt-1 text-[13px] text-ink-3">Diagnostikadan o'tgan talabalar ichida bo'shliq ulushi · Dasturlash asoslari</p>
          <ul className="mt-5 flex flex-col gap-4">
            {weakTopics.map((t) => (
              <li key={t.id} className="grid grid-cols-[180px_1fr_44px] items-center gap-4">
                <span className="truncate text-[13.5px] font-medium text-ink">{t.name}</span>
                <span className="h-2.5 overflow-hidden rounded-full bg-line-soft">
                  <span data-bar className={cx('block h-full rounded-full', t.pct >= 50 ? 'bg-gap' : t.pct >= 30 ? 'bg-decline' : 'bg-accent')} style={{ width: `${t.pct}%` }} />
                </span>
                <span className="tnum text-right text-[13.5px] font-semibold text-ink">{t.pct}%</span>
              </li>
            ))}
          </ul>
          <button onClick={() => nav('/staff/heatmap')} className="mt-5 inline-flex items-center gap-1 text-[13.5px] font-semibold text-accent hover:underline underline-offset-4">
            Guruh xaritasini ochish <ChevronRight size={15} />
          </button>
        </section>
        <section data-reveal className="rounded-2xl border border-line bg-surface p-6">
          <h2 className="text-[17px] font-bold tracking-tight text-ink">Tafovut xaritasi</h2>
          <p className="mb-4 mt-1 text-[13px] text-ink-3">Nuqtani bosing — talaba profili ochiladi</p>
          <GapScatter items={students} height={230} />
        </section>
      </div>
    </div>
  )
}

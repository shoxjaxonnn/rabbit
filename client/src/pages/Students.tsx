import { ArrowDown, ArrowUp, ArrowUpDown, SearchX, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, Delta, GapPill, PageHeader, cx } from '../components/ui'
import { GAP_LABEL, students, type GapType, type Student } from '../data/mock'

const FILTERS: (GapType | 'all')[] = ['all', 'inflated', 'hidden', 'declining', 'stable']
const GROUPS = ['Hammasi', ...Array.from(new Set(students.map((s) => s.group)))]

const DIAG: Record<NonNullable<Student['diagnostic']>, { label: string; cls: string }> = {
  assigned: { label: 'Tayinlangan', cls: 'bg-accent-soft text-accent' },
  in_progress: { label: 'Jarayonda', cls: 'bg-decline-soft text-decline' },
  done: { label: 'Yakunlangan', cls: 'bg-verified-soft text-verified' },
}

function DiagPill({ d }: { d: Student['diagnostic'] }) {
  if (!d) return <span className="text-ink-3">—</span>
  return <span className={cx('inline-flex rounded-full px-2 py-0.5 text-[12px] font-medium', DIAG[d].cls)}>{DIAG[d].label}</span>
}

export default function Students() {
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [group, setGroup] = useState('Hammasi')
  const [filter, setFilter] = useState<GapType | 'all'>('all')
  const [dir, setDir] = useState<'asc' | 'desc' | null>('asc')

  const rows = useMemo(() => {
    const list = students.filter((s) =>
      s.name.toLowerCase().includes(q.trim().toLowerCase()) &&
      (group === 'Hammasi' || s.group === group) &&
      (filter === 'all' || s.gap === filter),
    )
    if (!dir) return list
    const k = dir === 'asc' ? 1 : -1
    return [...list].sort((a, b) => k * ((a.computed - a.hemis) - (b.computed - b.hemis)))
  }, [q, group, filter, dir])

  const SortIcon = dir === 'asc' ? ArrowUp : dir === 'desc' ? ArrowDown : ArrowUpDown

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Talabalar"
        sub={`${rows.length} / ${students.length} talaba · Kompyuter injiniringi fakulteti`}
        actions={
          <>
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Talaba qidirish"
                aria-label="Talaba qidirish"
                className="h-9 w-56 rounded-lg border border-line bg-surface pl-9 pr-3 text-[13px] placeholder:text-ink-3 hover:border-ink-3/40 focus:border-accent focus:outline-none"
              />
            </div>
            <label className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-[13px] text-ink-3 hover:bg-ground">
              Guruh:
              <select value={group} onChange={(e) => setGroup(e.target.value)} className="cursor-pointer bg-transparent font-medium text-ink focus:outline-none">
                {GROUPS.map((g) => <option key={g}>{g}</option>)}
              </select>
            </label>
          </>
        }
      />

      <Card
        pad={false}
        title="Barcha talabalar"
        action={
          <div className="flex rounded-lg bg-line-soft p-0.5" role="tablist" aria-label="Tur bo'yicha filtr">
            {FILTERS.map((f) => (
              <button
                key={f}
                role="tab"
                aria-selected={filter === f}
                onClick={() => setFilter(f)}
                className={cx('h-7 rounded-md px-2.5 text-[12.5px] font-medium', filter === f ? 'bg-surface text-ink shadow-[0_1px_2px_rgba(16,24,40,.08)]' : 'text-ink-3 hover:text-ink')}
              >
                {f === 'all' ? 'Hammasi' : GAP_LABEL[f]}
              </button>
            ))}
          </div>
        }
      >
        <table className="w-full text-[13.5px]">
          <thead>
            <tr className="border-b border-line-soft text-left bg-ground/70 text-[12.5px] text-ink-2">
              <th className="py-2.5 pl-5 font-semibold">Talaba</th>
              <th className="py-2.5 font-semibold">Tur</th>
              <th className="py-2.5 text-right font-semibold">HEMIS</th>
              <th className="py-2.5 text-right font-semibold">Hisoblangan</th>
              <th className="py-2.5 text-right font-semibold">Tasdiqlangan</th>
              <th className="py-2.5 pr-4 text-right font-semibold" aria-sort={dir === 'asc' ? 'ascending' : dir === 'desc' ? 'descending' : 'none'}>
                <button onClick={() => setDir((d) => (d === 'asc' ? 'desc' : 'asc'))} className="inline-flex items-center gap-1 rounded hover:text-ink">
                  Farq <SortIcon size={12} />
                </button>
              </th>
              <th className="py-2.5 text-right font-semibold">Davomat</th>
              <th className="py-2.5 pl-6 pr-5 font-semibold">Diagnostika holati</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr
                key={s.id}
                tabIndex={0}
                onClick={() => nav(`/staff/students/${s.id}`)}
                onKeyDown={(e) => { if (e.key === 'Enter') nav(`/staff/students/${s.id}`) }}
                className="cursor-pointer border-b border-line-soft last:border-0 hover:bg-ground/70 focus-visible:bg-ground/70"
              >
                <td className="py-3 pl-5">
                  <div className="font-medium text-ink">{s.name}</div>
                  <div className="text-[12px] text-ink-3">{s.group}</div>
                </td>
                <td className="py-3"><GapPill gap={s.gap} /></td>
                <td className="tnum py-3 text-right">{s.hemis}</td>
                <td className="tnum py-3 text-right">{s.computed}</td>
                <td className="tnum py-3 text-right">{s.verified ?? <span className="text-ink-3">—</span>}</td>
                <td className="py-3 pr-4 text-right"><Delta value={s.computed - s.hemis} /></td>
                <td className="tnum py-3 text-right">{s.attendance[s.attendance.length - 1]}%</td>
                <td className="py-3 pl-6 pr-5"><DiagPill d={s.diagnostic} /></td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={8} className="px-5 py-14 text-center">
                  <SearchX size={22} className="mx-auto text-ink-3" />
                  <div className="mt-2 font-medium text-ink">Talaba topilmadi</div>
                  <div className="mt-0.5 text-[13px] text-ink-3">Qidiruv yoki filtrlarni o'zgartirib ko'ring.</div>
                  <button onClick={() => { setQ(''); setGroup('Hammasi'); setFilter('all') }} className="mt-3 text-[13px] font-medium text-accent hover:underline underline-offset-2">Filtrlarni tozalash</button>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  )
}

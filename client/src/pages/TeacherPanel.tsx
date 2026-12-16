import { Check, ChevronDown, ChevronRight, ClipboardPlus, Info, Users } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { cx } from '../components/ui'
import { masteryGrid, students, subject, topics, type Mastery } from '../data/mock'
import { pop } from '../lib/anim'

// Deterministic pseudo-random offset per (student, topic) so the demo is stable.
const jitter = (a: string, b: string, span: number) => {
  let h = 0
  for (const c of a + b) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return (h % (span * 2 + 1)) - span
}
const VERIFIED_BASE: Record<Mastery, number | null> = { mastered: 90, partial: 68, gap: 45, untested: null }

function cell(studentId: string, hemis: number, topicId: string) {
  const m = masteryGrid[studentId]?.[topicId] ?? 'untested'
  const base = VERIFIED_BASE[m]
  const v = base === null ? null : Math.max(20, Math.min(99, base + jitter(studentId, topicId, 5)))
  const h = Math.max(30, Math.min(99, hemis + jitter(topicId, studentId, 8)))
  return { m, v, h }
}

function Dropdown({ label, value, options, onChange }: { label?: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <label className="flex flex-col gap-1.5">
      {label && <span className="text-[13.5px] font-medium text-ink-2">{label}</span>}
      <span className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-11 w-full appearance-none rounded-xl border border-line bg-surface pl-4 pr-10 text-[13.5px] font-semibold text-ink hover:border-ink-3/40 focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/10"
        >
          {options.map((o) => <option key={o}>{o}</option>)}
        </select>
        <ChevronDown size={16} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-3" />
      </span>
    </label>
  )
}

export default function TeacherPanel() {
  const nav = useNavigate()
  const root = useRef<HTMLDivElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  const [subj, setSubj] = useState(subject.name)
  const [dir, setDir] = useState('Dasturiy injiniring')
  const [group, setGroup] = useState('Barcha guruhlar')
  const [selected, setSelected] = useState<string[]>(['t6', 't7'])
  const [onlyGaps, setOnlyGaps] = useState(false)
  const [assigned, setAssigned] = useState<Record<string, boolean>>({})

  const groups = useMemo(() => [...new Set(students.map((s) => s.group))].sort(), [])
  const cols = topics.filter((t) => selected.includes(t.id))

  // Animate cells whenever the topic selection or filters change.
  useGSAP(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    gsap.from('[data-cell]', { scale: 0.85, autoAlpha: 0, duration: 0.35, stagger: { each: 0.012, from: 'start' }, ease: 'back.out(2)' })
  }, { scope: grid, dependencies: [selected.join(), group, onlyGaps] })

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? (s.length > 1 ? s.filter((x) => x !== id) : s) : [...s, id].sort()))

  return (
    <div ref={root} className="flex flex-col gap-6">
      <div data-reveal className="flex flex-wrap items-center gap-3">
        <h1 className="text-[30px] font-bold tracking-tight text-ink">O'qituvchi paneli</h1>
        <div className="ml-auto w-64"><Dropdown value={subj} options={[subject.name, 'Diskret tuzilmalar', 'Elektronika va sxemotexnika']} onChange={setSubj} /></div>
      </div>

      <section data-reveal className="rounded-2xl border border-line bg-surface p-6">
        <h2 className="text-[19px] font-bold tracking-tight text-ink">Sillabus mavzulari</h2>
        <p className="mt-1 text-[14px] text-ink-3">Xaritada ko'rish uchun mavzularni belgilang. Har bir mavzu oldingisiga tayanadi.</p>
        <div className="mt-4 flex flex-wrap gap-2.5">
          {topics.map((t) => {
            const on = selected.includes(t.id)
            return (
              <button
                key={t.id}
                onClick={(e) => { toggle(t.id); pop(e.currentTarget) }}
                aria-pressed={on}
                className={cx('inline-flex h-11 items-center gap-2 rounded-xl border px-4 text-[13.5px] font-semibold transition-colors',
                  on ? 'border-accent bg-accent text-white shadow-[0_4px_12px_rgba(37,99,235,.28)]' : 'border-line bg-surface text-ink hover:border-accent/40 hover:bg-accent-soft/40')}
              >
                {on ? <Check size={16} strokeWidth={2.6} /> : <span className="tnum text-[12px] text-ink-3">{t.order}</span>}
                {t.name}
                {!on && <ChevronRight size={15} className="text-ink-3" />}
              </button>
            )
          })}
        </div>
      </section>

      <section data-reveal className="rounded-2xl border border-line bg-surface p-6">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-[19px] font-bold tracking-tight text-ink">Guruh bilim xaritasi</h2>
          <label className="ml-auto inline-flex cursor-pointer items-center gap-2.5 text-[13.5px] font-medium text-ink-2">
            <input type="checkbox" checked={onlyGaps} onChange={(e) => setOnlyGaps(e.target.checked)} className="peer sr-only" />
            <span className={cx('relative h-6 w-10 rounded-full transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-accent', onlyGaps ? 'bg-accent' : 'bg-line')}>
              <span className={cx('absolute top-0.5 size-5 rounded-full bg-white shadow transition-transform', onlyGaps ? 'translate-x-[18px]' : 'translate-x-0.5')} />
            </span>
            Faqat tafovutlilar
          </label>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <Dropdown label="Yo'nalish" value={dir} options={['Dasturiy injiniring', 'Kompyuter injiniringi']} onChange={setDir} />
          <Dropdown label="Guruh" value={group} options={['Barcha guruhlar', ...groups]} onChange={setGroup} />
        </div>
        <p className="mt-4 flex items-center gap-2 text-[13.5px] text-ink-3">
          <Info size={15} /> Har katakda: <b className="font-semibold text-ink-2">tasdiqlangan o'zlashtirish / HEMIS topshiriq bali</b>. Sariq katakda natija bahodan past.
        </p>

        <div ref={grid} className="mt-2">
          {groups.filter((g) => group === 'Barcha guruhlar' || g === group).map((g) => {
            const rows = students
              .filter((s) => s.group === g)
              .map((s) => ({ s, cells: cols.map((t) => cell(s.id, s.hemis, t.id)) }))
              .filter((r) => !onlyGaps || r.cells.some((c) => c.v !== null && c.v < c.h))
            const lowCount = rows.filter((r) => r.cells.some((c) => c.v !== null && c.v < c.h)).length
            return (
              <div key={g} className="mt-6">
                <div className="mb-3 flex items-center gap-2">
                  <Users size={17} className="text-accent" />
                  <span className="text-[16px] font-bold text-ink">{g}</span>
                  <span className="text-[13px] text-ink-3">· {rows.length} talaba</span>
                  {lowCount > 0 && <span className="ml-2 rounded-full bg-decline-soft px-2 py-0.5 text-[12px] font-semibold text-decline">{lowCount} talabada natija bahodan past</span>}
                </div>
                <div className="overflow-x-auto rounded-xl border border-line-soft">
                  <table className="w-full table-fixed text-[13.5px]">
                    <thead>
                      <tr className="bg-ground/80 text-left text-[12.5px] text-ink-2">
                        <th className="w-[34%] py-3 pl-4 font-semibold">Talaba</th>
                        {cols.map((t) => <th key={t.id} className="py-3 pr-3 font-semibold">{t.name}</th>)}
                        <th className="w-40 py-3 pr-4 text-right font-semibold">Amal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map(({ s, cells }) => (
                        <tr key={s.id} className="group border-t border-line-soft transition-colors hover:bg-accent-soft/30">
                          <td className="py-3 pl-4">
                            <button onClick={() => nav(`/staff/students/${s.id}`)} className="font-medium text-ink hover:text-accent">{s.name}</button>
                          </td>
                          {cells.map((c, i) => (
                            <td key={cols[i].id} className="py-3 pr-3">
                              {c.v === null ? (
                                <span data-cell className="inline-flex rounded-lg bg-line-soft px-2.5 py-1.5 font-mono text-[12.5px] text-ink-3">tekshirilmagan</span>
                              ) : (
                                <span
                                  data-cell
                                  title={c.v < c.h ? 'Tasdiqlangan natija HEMIS topshiriq balidan past' : 'Natija bahoga mos yoki yuqori'}
                                  className={cx('inline-flex rounded-lg px-2.5 py-1.5 font-mono text-[12.5px] font-semibold', c.v < c.h ? 'bg-decline-soft text-decline' : 'bg-verified-soft text-verified')}
                                >
                                  {c.v}% / {c.h}%
                                </span>
                              )}
                            </td>
                          ))}
                          <td className="py-3 pr-4 text-right">
                            {assigned[s.id] ? (
                              <span className="inline-flex h-8 items-center gap-1 text-[12.5px] font-semibold text-ink-3"><Check size={14} /> Tayinlandi</span>
                            ) : (
                              <button
                                onClick={(e) => { setAssigned((a) => ({ ...a, [s.id]: true })); pop(e.currentTarget) }}
                                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-accent/30 px-2.5 text-[12.5px] font-semibold text-accent opacity-0 transition-opacity hover:bg-accent-soft focus-visible:opacity-100 group-hover:opacity-100"
                              >
                                <ClipboardPlus size={14} /> Diagnostika
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                      {rows.length === 0 && (
                        <tr><td colSpan={cols.length + 2} className="py-8 text-center text-ink-3">Bu guruhda tanlangan mavzular bo'yicha tafovut yo'q.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}

import { useNavigate } from 'react-router-dom'
import type { Student } from '../data/mock'
import { cx } from './ui'

const DOT: Record<Student['gap'], string> = {
  inflated: 'bg-gap',
  hidden: 'bg-hidden',
  declining: 'bg-decline',
  stable: 'bg-ink-3/40',
}

// 2x2 gap map: x = HEMIS grade, y = computed (or verified) knowledge. Range 40–100 on both axes.
export default function GapScatter({ items, height = 260 }: { items: Student[]; height?: number }) {
  const nav = useNavigate()
  const pos = (v: number) => ((v - 40) / 60) * 100
  return (
    <div>
      <div className="relative ml-6 border-b border-l border-line" style={{ height }}>
        <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 text-[11.5px] font-medium">
          <div className="bg-hidden-soft/70 p-2 text-hidden">Yashirin salohiyat</div>
          <div className="p-2 text-right text-ink-3">Mustahkam</div>
          <div className="p-2 text-ink-3 self-end">Haqiqiy bo'shliq</div>
          <div className="bg-gap-soft/70 p-2 text-right text-gap self-stretch flex items-end justify-end">Shishirilgan</div>
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-line" />
        <div className="pointer-events-none absolute inset-y-0 left-1/2 border-l border-dashed border-line" />
        {items.map((s) => {
          const y = s.verified ?? s.computed
          return (
            <button
              key={s.id}
              onClick={() => nav(`/staff/students/${s.id}`)}
              title={`${s.name}: HEMIS ${s.hemis}, hisoblangan ${y}`}
              className={cx(
                'group absolute size-3 -translate-x-1/2 translate-y-1/2 rounded-full ring-2 ring-surface transition-transform hover:scale-150',
                DOT[s.gap],
              )}
              style={{ left: `${pos(s.hemis)}%`, bottom: `${pos(y)}%` }}
            >
              <span className="pointer-events-none absolute bottom-full left-1/2 mb-1.5 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-ink px-2 py-1 text-[11.5px] font-medium text-white group-hover:block">
                {s.name}
              </span>
            </button>
          )
        })}
        <span className="absolute -left-7 top-1/2 -translate-y-1/2 -rotate-90 text-[11px] text-ink-3">Bilim</span>
      </div>
      <div className="mt-1.5 ml-6 flex justify-between text-[11px] text-ink-3"><span>40</span><span>HEMIS bahosi</span><span>100</span></div>
    </div>
  )
}

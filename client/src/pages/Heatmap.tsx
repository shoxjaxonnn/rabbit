import { AlertTriangle, Check, Send } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Card, PageHeader, Select, cx } from '../components/ui'
import { MASTERY_LABEL, masteryGrid, students, subject, topics, type Mastery } from '../data/mock'

const CELL: Record<Mastery, string> = {
  mastered: 'bg-verified',
  partial: 'bg-decline',
  gap: 'bg-gap',
  untested: 'bg-line',
}
const LEGEND: Mastery[] = ['mastered', 'partial', 'gap', 'untested']

export default function Heatmap() {
  const nav = useNavigate()
  const [notified, setNotified] = useState(false)

  const stats = useMemo(
    () => topics.map((t) => {
      const vals = students.map((s) => masteryGrid[s.id]?.[t.id] ?? 'untested')
      return {
        topic: t,
        mastered: Math.round((vals.filter((v) => v === 'mastered').length / vals.length) * 100),
        gap: Math.round((vals.filter((v) => v === 'gap').length / vals.length) * 100),
      }
    }),
    [],
  )
  const weakest = stats.reduce((a, b) => (b.mastered < a.mastered ? b : a))
  const cols = `grid-cols-[200px_repeat(${topics.length},minmax(0,1fr))]`

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Guruh xaritasi"
        sub={`${subject.name} · tasdiqlangan o'zlashtirish mavzular kesimida`}
        actions={
          <>
            <Select label="Guruh" value="Hammasi" />
            <Select label="Fan" value={subject.name} />
          </>
        }
      />

      <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-gap-soft px-4 py-3.5">
        <AlertTriangle size={17} className="mt-0.5 shrink-0 text-gap" />
        <p className="text-[13.5px] leading-relaxed text-red-900">
          <b className="font-semibold">Guruhning <span className="tnum">{weakest.gap}%</span> i {weakest.topic.name} mavzusida bo'shliqqa ega</b> — bu dars muammosi bo'lishi mumkin.
        </p>
        <div className="ml-auto shrink-0">
          {notified ? (
            <span className="inline-flex h-9 items-center gap-1.5 text-[13px] font-medium text-verified"><Check size={15} /> Xabar yuborildi</span>
          ) : (
            <Button variant="secondary" onClick={() => setNotified(true)}><Send size={14} /> O'qituvchiga xabar berish</Button>
          )}
        </div>
      </div>

      <Card
        pad={false}
        title="Talabalar × mavzular"
        action={
          <div className="flex items-center gap-4 text-[12.5px] text-ink-2">
            {LEGEND.map((m) => (
              <span key={m} className="inline-flex items-center gap-1.5">
                <span className={cx('size-3 rounded-[3px]', CELL[m])} />{MASTERY_LABEL[m]}
              </span>
            ))}
          </div>
        }
      >
        {students.length === 0 ? (
          <p className="px-5 py-10 text-center text-ink-3">Talabalar topilmadi.</p>
        ) : (
          <div className="overflow-x-auto px-5 py-4">
            <div role="table" className="min-w-[760px]">
              <div className={cx('grid items-end gap-1.5', cols)} style={{ gridTemplateColumns: `200px repeat(${topics.length}, minmax(0, 1fr))` }}>
                <div className="text-[12px] text-ink-3">Talaba</div>
                {topics.map((t) => (
                  <div
                    key={t.id}
                    title={t.name}
                    className={cx('h-28 text-[12px] leading-tight', t.id === weakest.topic.id ? 'font-semibold text-gap' : 'text-ink-3')}
                  >
                    <span className="inline-block max-h-28 overflow-hidden whitespace-nowrap [writing-mode:vertical-rl] [transform:rotate(180deg)]">{t.name}</span>
                  </div>
                ))}

                {students.map((s) => (
                  <Row key={s.id} id={s.id} name={s.name} group={s.group} onOpen={() => nav(`/staff/students/${s.id}`)} weakestId={weakest.topic.id} />
                ))}

                <div className="mt-2 border-t border-line-soft pt-2 text-[12px] font-medium text-ink-2">O'zlashtirgan, %</div>
                {stats.map((st) => (
                  <div
                    key={st.topic.id}
                    className={cx('tnum mt-2 border-t border-line-soft pt-2 text-center text-[12.5px] font-semibold', st.topic.id === weakest.topic.id ? 'text-gap' : 'text-ink')}
                  >
                    {st.mastered}%
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}

function Row({ id, name, group, onOpen, weakestId }: { id: string; name: string; group: string; onOpen: () => void; weakestId: string }) {
  return (
    <>
      <button onClick={onOpen} className="group flex flex-col items-start rounded-md py-1 text-left hover:bg-ground">
        <span className="text-[13.5px] font-medium text-ink group-hover:text-accent">{name}</span>
        <span className="text-[12px] text-ink-3">{group}</span>
      </button>
      {topics.map((t) => {
        const m: Mastery = masteryGrid[id]?.[t.id] ?? 'untested'
        return (
          <div key={t.id} className="group/cell relative flex items-center justify-center">
            <span
              tabIndex={0}
              aria-label={`${name} · ${t.name} · ${MASTERY_LABEL[m]}`}
              data-pop className={cx('h-8 w-full rounded-md transition-opacity hover:opacity-80', CELL[m], t.id === weakestId && m === 'gap' && 'ring-1 ring-red-300')}
            />
            <span role="tooltip" className="pointer-events-none absolute bottom-full z-10 mb-1 hidden whitespace-nowrap rounded-md bg-ink px-2 py-1 text-[12px] text-white shadow-[0_2px_6px_rgba(16,24,40,.18)] group-hover/cell:block group-focus-within/cell:block">
              {name} · {t.name} · {MASTERY_LABEL[m]}
            </span>
          </div>
        )
      })}
    </>
  )
}

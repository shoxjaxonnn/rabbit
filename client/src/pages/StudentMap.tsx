import { ArrowRight, Dumbbell, ListChecks, Quote } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Sheet } from '../components/Sheet'
import { Button, MasteryPill, cx } from '../components/ui'
import { MASTERY_LABEL, subject, type Mastery } from '../data/mock'
import { topicDetails, type TopicDetail } from '../data/studentPortal'

const NODE: Record<Mastery, string> = {
  mastered: 'border-verified bg-verified text-white',
  partial: 'border-decline bg-decline-soft text-decline',
  gap: 'border-gap bg-gap-soft text-gap',
  untested: 'border-line bg-surface text-ink-3',
}
const FILTERS: (Mastery | 'all')[] = ['all', 'gap', 'partial', 'mastered']

export default function StudentMap() {
  const nav = useNavigate()
  const [filter, setFilter] = useState<Mastery | 'all'>('all')
  const [open, setOpen] = useState<TopicDetail | null>(null)
  const count = (m: Mastery) => topicDetails.filter((t) => t.status === m).length

  return (
    <div className="flex flex-col gap-4 px-4 pb-8 pt-5">
      <header>
        <h1 className="text-[22px] font-semibold tracking-tight text-ink">Bilim xaritasi</h1>
        <p className="mt-0.5 text-[13.5px] text-ink-3">{subject.name} · mavzular o'rganish tartibida</p>
      </header>

      <div className="grid grid-cols-3 gap-2">
        {(['mastered', 'partial', 'gap'] as const).map((m) => (
          <div key={m} className="rounded-xl border border-line px-3 py-2.5">
            <div className="tnum text-[22px] font-semibold text-ink">{count(m)}</div>
            <div className="flex items-center gap-1.5 text-[12px] text-ink-3">
              <span className={cx('size-2 rounded-full', m === 'mastered' ? 'bg-verified' : m === 'partial' ? 'bg-decline' : 'bg-gap')} />
              {MASTERY_LABEL[m]}
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-1 overflow-x-auto rounded-xl bg-line-soft p-1">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cx('h-9 flex-1 whitespace-nowrap rounded-lg px-2.5 text-[13px] font-medium', filter === f ? 'bg-surface text-ink shadow-[0_1px_2px_rgba(16,24,40,.08)]' : 'text-ink-3')}
          >
            {f === 'all' ? 'Hammasi' : MASTERY_LABEL[f]}
          </button>
        ))}
      </div>

      <ol className="relative">
        {topicDetails.map((t, i) => {
          const dim = filter !== 'all' && t.status !== filter
          const last = i === topicDetails.length - 1
          return (
            <li key={t.id} className={cx('relative flex gap-3 transition-opacity', dim && 'opacity-30')}>
              <div className="flex flex-col items-center">
                <span className={cx('tnum z-10 grid size-9 shrink-0 place-items-center rounded-full border-2 text-[13px] font-semibold', NODE[t.status])}>{t.order}</span>
                {!last && <span className="w-0.5 flex-1 bg-line" />}
              </div>
              <button
                onClick={() => setOpen(t)}
                disabled={dim}
                className="mb-3 flex min-h-[64px] flex-1 items-center gap-3 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-left transition-colors hover:bg-ground disabled:pointer-events-none"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-[14.5px] font-medium text-ink">{t.name}</div>
                  <div className="truncate text-[12px] text-ink-3">
                    {t.prereq.length ? `Tayanadi: ${t.prereq.map((p) => p.name).join(', ')}` : 'Boshlang\'ich mavzu'}
                  </div>
                  {t.inPlan && <div className="mt-1 inline-flex items-center gap-1 text-[11.5px] font-medium text-accent"><ListChecks size={12} /> Rejangizda</div>}
                </div>
                <MasteryPill m={t.status} />
              </button>
            </li>
          )
        })}
      </ol>

      <Sheet open={!!open} onClose={() => setOpen(null)} title={open?.name ?? ''}>
        {open && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <MasteryPill m={open.status} />
              <span className="text-[12.5px] text-ink-3">{open.order}-mavzu</span>
            </div>
            <p className="text-[14px] leading-relaxed text-ink-2">{open.explain}</p>

            {open.prereq.length > 0 && (
              <div>
                <div className="mb-2 text-[13px] font-medium text-ink-2">Qaysi mavzularga tayanadi</div>
                <div className="flex flex-col gap-1.5">
                  {open.prereq.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setOpen(topicDetails.find((x) => x.id === p.id) ?? null)}
                      className="flex min-h-[44px] items-center gap-2 rounded-lg border border-line px-3 text-left text-[13.5px] hover:bg-ground"
                    >
                      <span className="flex-1 text-ink">{p.name}</span>
                      <MasteryPill m={p.status} />
                      <ArrowRight size={14} className="text-ink-3" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {open.evidence && (
              <div className="rounded-xl bg-ground p-3.5">
                <div className="mb-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-ink-2"><Quote size={13} /> Intervyudagi javobingiz</div>
                <p className="text-[12.5px] text-ink-3">{open.evidence.question}</p>
                <p className="mt-1.5 text-[13.5px] italic leading-relaxed text-ink">«{open.evidence.quote}»</p>
              </div>
            )}

            <div className="flex flex-col gap-2">
              {open.status !== 'mastered' && (
                <Button size="lg" className="h-12 w-full" onClick={() => nav(`/me/interview?mode=practice&topic=${encodeURIComponent(open.name)}`)}>
                  <Dumbbell size={17} /> Shu mavzuda mashq qilish
                </Button>
              )}
              {open.inPlan && (
                <Button variant="secondary" size="lg" className="h-12 w-full" onClick={() => nav('/me/plan')}>
                  <ListChecks size={17} /> Rejada ko'rish
                </Button>
              )}
            </div>
          </div>
        )}
      </Sheet>
    </div>
  )
}

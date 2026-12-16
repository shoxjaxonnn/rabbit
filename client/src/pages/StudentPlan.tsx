import { Check, CheckCircle2, ChevronDown, Lock, RotateCcw, Send, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Toast } from '../components/Sheet'
import { Button, cx } from '../components/ui'
import { planSteps, usePlanProgress } from '../data/studentPortal'

export default function StudentPlan() {
  const plan = usePlanProgress()
  const [openId, setOpenId] = useState<string | null>(plan.current?.id ?? null)
  const [requested, setRequested] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const allDone = plan.completed === plan.total
  const pct = Math.round((plan.completed / plan.total) * 100)
  const minutesLeft = planSteps.flatMap((s) => s.tasks).filter((t) => !plan.done[t.id]).reduce((a, t) => a + t.minutes, 0)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2400)
    return () => clearTimeout(t)
  }, [toast])

  const toggle = (stepId: string, taskId: string) => {
    const s = planSteps.find((p) => p.id === stepId)!
    const finishing = !plan.done[taskId] && s.tasks.filter((t) => t.id !== taskId).every((t) => plan.done[t.id])
    plan.toggle(taskId)
    if (finishing) {
      setToast(`«${s.topic}» yakunlandi`)
      const next = planSteps.find((p) => p.after === stepId)
      if (next) setTimeout(() => setOpenId(next.id), 300)
    }
  }

  return (
    <div className="flex flex-col gap-4 px-4 pb-8 pt-5">
      <header>
        <h1 className="text-[22px] font-semibold tracking-tight text-ink">Shaxsiy reja</h1>
        <p className="mt-0.5 text-[13.5px] text-ink-3">Diagnostika natijasidan tuzilgan · mavzular sillabusdan</p>
      </header>

      <section className="rounded-2xl border border-line p-4">
        <div className="flex items-baseline gap-2">
          <span className="tnum text-[32px] font-semibold leading-none tracking-tight text-ink">{pct}%</span>
          <span className="text-[13px] text-ink-3">bajarildi</span>
          <span className="tnum ml-auto text-[12.5px] text-ink-3">{plan.completed}/{plan.total} vazifa · ~{minutesLeft} daq qoldi</span>
        </div>
        <div className="mt-3 flex gap-1">
          {planSteps.map((s) => (
            <div key={s.id} className="h-2 flex-1 overflow-hidden rounded-full bg-line-soft">
              <div className="h-full rounded-full bg-verified transition-[width] duration-500" style={{ width: `${(plan.stepCount(s) / s.tasks.length) * 100}%` }} />
            </div>
          ))}
        </div>
        <div className="mt-1.5 flex gap-1 text-[11.5px] text-ink-3">
          {planSteps.map((s) => <span key={s.id} className="flex-1 truncate">{s.topic}</span>)}
        </div>
      </section>

      <ol className="flex flex-col gap-3">
        {planSteps.map((s, i) => {
          const locked = plan.locked(s)
          const done = plan.stepDone(s)
          const open = openId === s.id && !locked
          return (
            <li key={s.id} className={cx('rounded-2xl border bg-surface', open ? 'border-accent/40' : 'border-line')}>
              <button
                onClick={() => !locked && setOpenId(open ? null : s.id)}
                aria-expanded={open}
                disabled={locked}
                className="flex min-h-[64px] w-full items-center gap-3 px-4 py-3 text-left disabled:cursor-not-allowed"
              >
                <span className={cx('tnum grid size-8 shrink-0 place-items-center rounded-full text-[13px] font-semibold', done ? 'bg-verified text-white' : locked ? 'bg-line-soft text-ink-3' : 'bg-accent-soft text-accent')}>
                  {done ? <Check size={16} strokeWidth={3} /> : locked ? <Lock size={14} /> : i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className={cx('text-[15px] font-semibold', locked ? 'text-ink-3' : 'text-ink')}>{s.topic}</div>
                  <div className="text-[12.5px] text-ink-3">
                    {locked ? `«${planSteps.find((p) => p.id === s.after)?.topic}» tugagach ochiladi` : `${plan.stepCount(s)}/${s.tasks.length} vazifa · ${s.weeks} hafta`}
                  </div>
                </div>
                {!locked && <ChevronDown size={18} className={cx('text-ink-3 transition-transform', open && 'rotate-180')} />}
              </button>
              {open && (
                <div className="border-t border-line-soft px-4 pb-4 pt-3">
                  <p className="text-[13px] text-ink-2"><span className="font-medium text-ink">Nega:</span> {s.why}</p>
                  <p className="mt-1 text-[13px] text-ink-2"><span className="font-medium text-ink">Qanday:</span> {s.how}</p>
                  <ul className="mt-2">
                    {s.tasks.map((t) => {
                      const on = !!plan.done[t.id]
                      return (
                        <li key={t.id}>
                          <button onClick={() => toggle(s.id, t.id)} className="flex min-h-[48px] w-full items-center gap-3 rounded-lg px-1 text-left hover:bg-ground">
                            <span className={cx('grid size-6 shrink-0 place-items-center rounded-md border transition-colors', on ? 'border-verified bg-verified text-white' : 'border-line text-transparent')}>
                              <Check size={14} strokeWidth={3} />
                            </span>
                            <span className={cx('flex-1 text-[14px]', on ? 'text-ink-3 line-through' : 'text-ink')}>{t.label}</span>
                            <span className="tnum text-[12px] text-ink-3">{t.minutes} daq</span>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )}
            </li>
          )
        })}
      </ol>

      <section className={cx('rounded-2xl border p-4', allDone ? 'border-verified/40 bg-verified-soft' : 'border-line bg-ground')}>
        <div className="flex items-start gap-3">
          <Sparkles size={18} className={cx('mt-0.5 shrink-0', allDone ? 'text-verified' : 'text-ink-3')} />
          <div>
            <h2 className="text-[15px] font-semibold text-ink">Qayta diagnostika</h2>
            <p className="text-[13px] text-ink-2">
              {allDone ? "Reja bajarildi. Kuratoringizdan qayta diagnostika so'rang — yangi natija rasmiy ballga yoziladi." : 'Reja to\'liq bajarilgach, qayta diagnostika so\'rash mumkin bo\'ladi.'}
            </p>
          </div>
        </div>
        {requested ? (
          <div className="mt-3 flex items-center gap-2 text-[13.5px] font-medium text-verified"><CheckCircle2 size={17} /> So'rov kuratorga yuborildi</div>
        ) : (
          <Button size="lg" className="mt-3 h-12 w-full" disabled={!allDone} onClick={() => setRequested(true)}>
            <Send size={16} /> Qayta diagnostika so'rash
          </Button>
        )}
      </section>

      <button onClick={() => { plan.reset(); setRequested(false); setOpenId('p1') }} className="mx-auto inline-flex min-h-[44px] items-center gap-1.5 text-[12.5px] text-ink-3 hover:text-ink">
        <RotateCcw size={13} /> Demo holatini tiklash
      </button>
      <Toast text={toast} />
    </div>
  )
}

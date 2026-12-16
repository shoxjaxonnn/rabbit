import { Bell, Check, CheckCircle2, ChevronRight, Clock, Dumbbell, Headphones, Lock, Mic, ShieldCheck, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Sheet, Toast } from '../components/Sheet'
import { Button, cx } from '../components/ui'
import { MASTERY_LABEL, sampleResult, students, type Mastery } from '../data/mock'
import { notifications, planSteps, topicDetails, usePlanProgress, weekActivity } from '../data/studentPortal'

const SEG: Record<Mastery, string> = { mastered: 'bg-verified', partial: 'bg-decline', gap: 'bg-gap', untested: 'bg-line' }

type MicState = 'idle' | 'testing' | 'ok'

export default function StudentHome() {
  const nav = useNavigate()
  const me = students[1]
  const first = me.name.split(' ')[1]
  const plan = usePlanProgress()

  const [notifOpen, setNotifOpen] = useState(false)
  const [read, setRead] = useState(false)
  const [mic, setMic] = useState<MicState>('idle')
  const [quiet, setQuiet] = useState(false)
  const [practiceOpen, setPracticeOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [dayPick, setDayPick] = useState<number | null>(4)

  const unread = read ? 0 : notifications.filter((n) => n.unread).length
  const mastered = topicDetails.filter((t) => t.status === 'mastered').length
  const step = plan.current
  const maxMin = Math.max(...weekActivity.map((d) => d.minutes))
  const weekTotal = weekActivity.reduce((a, d) => a + d.minutes, 0)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2400)
    return () => clearTimeout(t)
  }, [toast])

  const testMic = () => {
    setMic('testing')
    setTimeout(() => setMic('ok'), 1600)
  }

  const toggleTask = (id: string) => {
    const s = planSteps.find((p) => p.tasks.some((t) => t.id === id))
    const willFinish = s && !plan.done[id] && s.tasks.filter((t) => t.id !== id).every((t) => plan.done[t.id])
    plan.toggle(id)
    if (willFinish) setToast(`Ajoyib! «${s.topic}» qadami yakunlandi`)
  }

  return (
    <div className="flex flex-col gap-4 px-4 pb-8 pt-5">
      {/* Header */}
      <header className="flex items-center gap-3">
        <div className="grid size-11 place-items-center rounded-full bg-accent-soft text-[14px] font-semibold text-accent">KN</div>
        <div className="min-w-0 flex-1">
          <h1 className="text-[20px] font-semibold leading-tight tracking-tight text-ink">Salom, {first}</h1>
          <p className="text-[13px] text-ink-3">Guruh {me.group} · 2-kurs</p>
        </div>
        <button
          onClick={() => { setNotifOpen(true); setRead(true) }}
          aria-label={`Bildirishnomalar${unread ? `, ${unread} ta yangi` : ''}`}
          className="relative grid size-11 place-items-center rounded-xl border border-line text-ink-2 hover:bg-ground"
        >
          <Bell size={19} />
          {unread > 0 && <span className="tnum absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-gap text-[11px] font-semibold text-white ring-2 ring-surface">{unread}</span>}
        </button>
      </header>

      {/* Verified score summary */}
      <Link to="/me/result" className="group rounded-2xl border border-line bg-surface p-4 transition-colors hover:bg-ground">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-[13px] text-ink-3">Tasdiqlangan o'zlashtirish · Dasturlash asoslari</div>
            <div className="mt-1 flex items-baseline gap-3">
              <span className="tnum text-[40px] font-semibold leading-none tracking-tight text-ink">{sampleResult.verified}</span>
              <span className="text-[13px] text-ink-3">HEMIS <span className="tnum font-medium text-ink-2">{sampleResult.hemis}</span></span>
              <span className="tnum rounded-full bg-hidden-soft px-2 py-0.5 text-[12px] font-semibold text-hidden">+{sampleResult.verified - sampleResult.hemis}</span>
            </div>
          </div>
          <ChevronRight size={18} className="mt-1 text-ink-3 transition-transform group-hover:translate-x-0.5" />
        </div>
        <p className="mt-2 text-[13px] leading-snug text-ink-2">Bilimingiz HEMIS bahosidan yuqori ekani intervyuda tasdiqlandi.</p>
        <div className="mt-3 flex gap-1" aria-label={`${mastered} / ${topicDetails.length} mavzu tasdiqlangan`}>
          {topicDetails.map((t) => (
            <span key={t.id} title={`${t.name}: ${MASTERY_LABEL[t.status]}`} className={cx('h-2 flex-1 rounded-full', SEG[t.status])} />
          ))}
        </div>
        <div className="mt-1.5 flex justify-between text-[12px] text-ink-3">
          <span><span className="tnum font-medium text-ink-2">{mastered}</span> / {topicDetails.length} mavzu tasdiqlangan</span>
          <span>Xaritani ko'rish</span>
        </div>
      </Link>

      {/* Assigned diagnostic with preflight */}
      <section className="rounded-2xl border border-accent/30 bg-accent-soft/60 p-4">
        <div className="flex items-start gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-white"><ShieldCheck size={20} /></div>
          <div className="min-w-0 flex-1">
            <h2 className="text-[15.5px] font-semibold text-ink">Rasmiy diagnostika tayinlandi</h2>
            <p className="text-[13px] text-ink-2">Dasturlash asoslari · Dekanat, M. Yusupova</p>
          </div>
          <span className="tnum shrink-0 rounded-full bg-surface px-2 py-1 text-[12px] font-medium text-decline">2 kun qoldi</span>
        </div>
        <p className="mt-3 flex items-center gap-2 text-[13px] text-ink-2"><Clock size={15} className="text-ink-3" /> ~10 daqiqa · 6–8 savol · javob ovozda</p>

        <div className="mt-3 flex flex-col divide-y divide-line-soft rounded-xl border border-line bg-surface">
          <div className="flex min-h-[52px] items-center gap-3 px-3">
            <Mic size={17} className="text-ink-3" />
            <span className="flex-1 text-[14px] text-ink">Mikrofon</span>
            {mic === 'idle' && <Button size="sm" variant="secondary" onClick={testMic}>Tekshirish</Button>}
            {mic === 'testing' && (
              <span className="flex items-center gap-2 text-[12.5px] text-ink-3">
                <span className="flex h-4 items-end gap-0.5" aria-hidden>
                  {[0, 1, 2, 3, 4].map((i) => (
                    <span key={i} className="w-1 rounded-full bg-accent motion-safe:animate-pulse" style={{ height: `${30 + ((i * 37) % 70)}%`, animationDelay: `${i * 120}ms` }} />
                  ))}
                </span>
                Gapiring…
              </span>
            )}
            {mic === 'ok' && <span className="flex items-center gap-1 text-[13px] font-medium text-verified"><CheckCircle2 size={16} /> Ishlayapti</span>}
          </div>
          <label className="flex min-h-[52px] cursor-pointer items-center gap-3 px-3">
            <Headphones size={17} className="text-ink-3" />
            <span className="flex-1 text-[14px] text-ink">Tinch joydaman</span>
            <input type="checkbox" checked={quiet} onChange={(e) => setQuiet(e.target.checked)} className="peer sr-only" />
            <span className={cx('relative h-6 w-10 rounded-full transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-accent', quiet ? 'bg-accent' : 'bg-line')}>
              <span className={cx('absolute top-0.5 size-5 rounded-full bg-white shadow transition-transform', quiet ? 'translate-x-[18px]' : 'translate-x-0.5')} />
            </span>
          </label>
        </div>

        <Button size="lg" className="mt-3 h-12 w-full" onClick={() => nav('/me/interview')}>
          <Mic size={18} /> {mic === 'ok' && quiet ? 'Tayyorman — boshlash' : 'Boshlash'}
        </Button>
        {!(mic === 'ok' && quiet) && <p className="mt-2 text-center text-[12px] text-ink-3">Boshlashdan oldin mikrofonni tekshirib oling</p>}
      </section>

      {/* Today's step */}
      <section className="rounded-2xl border border-line bg-surface p-4">
        <div className="flex items-center gap-2">
          <h2 className="flex-1 text-[15.5px] font-semibold text-ink">Bugungi qadam</h2>
          <span className="tnum text-[12.5px] text-ink-3">Reja: {plan.completed}/{plan.total}</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line-soft">
          <div className="h-full rounded-full bg-verified transition-[width] duration-500" style={{ width: `${(plan.completed / plan.total) * 100}%` }} />
        </div>
        {step ? (
          <>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-[16px] font-semibold text-ink">{step.topic}</span>
              <span className="tnum text-[12.5px] text-ink-3">{plan.stepCount(step)}/{step.tasks.length}</span>
            </div>
            <p className="text-[13px] text-ink-3">{step.why}</p>
            <ul className="mt-2 flex flex-col">
              {step.tasks.map((t) => {
                const on = !!plan.done[t.id]
                return (
                  <li key={t.id}>
                    <button onClick={() => toggleTask(t.id)} className="flex min-h-[48px] w-full items-center gap-3 rounded-lg px-1 text-left hover:bg-ground">
                      <span className={cx('grid size-6 shrink-0 place-items-center rounded-md border transition-colors', on ? 'border-verified bg-verified text-white' : 'border-line bg-surface text-transparent')}>
                        <Check size={14} strokeWidth={3} />
                      </span>
                      <span className={cx('flex-1 text-[14px]', on ? 'text-ink-3 line-through' : 'text-ink')}>{t.label}</span>
                      <span className="tnum shrink-0 text-[12px] text-ink-3">{t.minutes} daq</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </>
        ) : (
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-verified-soft px-3 py-3 text-[13.5px] text-verified">
            <CheckCircle2 size={17} /> Reja to'liq bajarildi. Qayta diagnostika so'rashingiz mumkin.
          </div>
        )}
        <Link to="/me/plan" className="mt-2 inline-flex min-h-[44px] items-center gap-1 text-[13.5px] font-medium text-accent">
          To'liq rejani ochish <ChevronRight size={15} />
        </Link>
      </section>

      {/* Practice */}
      <section className="rounded-2xl border border-line bg-surface p-4">
        <div className="flex items-start gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-hidden-soft text-hidden"><Dumbbell size={19} /></div>
          <div className="min-w-0 flex-1">
            <h2 className="text-[15.5px] font-semibold text-ink">Mashq intervyu</h2>
            <p className="text-[13px] leading-snug text-ink-3">Faqat o'zingiz uchun: rasmiy ballga ta'sir qilmaydi, o'qituvchi ko'rmaydi.</p>
          </div>
        </div>
        <Button variant="secondary" size="lg" className="mt-3 h-12 w-full" onClick={() => setPracticeOpen(true)}>
          <Sparkles size={17} /> Mavzu tanlab mashq qilish
        </Button>
      </section>

      {/* Weekly activity */}
      <section className="rounded-2xl border border-line bg-surface p-4">
        <div className="flex items-baseline gap-2">
          <h2 className="flex-1 text-[15.5px] font-semibold text-ink">Shu hafta</h2>
          <span className="text-[12.5px] text-ink-3"><span className="tnum font-medium text-ink-2">{weekTotal}</span> daqiqa o'qidingiz</span>
        </div>
        <div className="mt-4 grid h-28 grid-cols-7 items-end gap-2">
          {weekActivity.map((d, i) => (
            <button key={d.day} onClick={() => setDayPick(i)} className="group flex h-full flex-col items-center justify-end gap-1.5" aria-label={`${d.day}: ${d.minutes} daqiqa`}>
              <span className={cx('tnum text-[11px] font-medium', dayPick === i ? 'text-ink' : 'text-transparent')}>{d.minutes}</span>
              <span
                className={cx('w-full rounded-md transition-colors', d.minutes === 0 ? 'bg-line-soft' : dayPick === i ? 'bg-accent' : 'bg-accent/30 group-hover:bg-accent/50')}
                style={{ height: d.minutes === 0 ? 4 : `${(d.minutes / maxMin) * 70}%` }}
              />
              <span className={cx('text-[11.5px]', dayPick === i ? 'font-semibold text-ink' : 'text-ink-3')}>{d.day}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Notifications sheet */}
      <Sheet open={notifOpen} onClose={() => setNotifOpen(false)} title="Bildirishnomalar">
        <ul className="flex flex-col gap-2">
          {notifications.map((n) => (
            <li key={n.id} className={cx('rounded-xl border px-3.5 py-3', n.unread ? 'border-accent/25 bg-accent-soft/50' : 'border-line')}>
              <div className="flex items-baseline gap-2">
                <span className="flex-1 text-[14px] font-medium text-ink">{n.title}</span>
                <span className="shrink-0 text-[12px] text-ink-3">{n.time}</span>
              </div>
              <p className="mt-0.5 text-[13px] text-ink-2">{n.body}</p>
            </li>
          ))}
        </ul>
      </Sheet>

      <PracticeSheet open={practiceOpen} onClose={() => setPracticeOpen(false)} />
      <Toast text={toast} />
    </div>
  )
}

function PracticeSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const nav = useNavigate()
  const ordered = useMemo(() => {
    const rank: Record<Mastery, number> = { gap: 0, partial: 1, untested: 2, mastered: 3 }
    return [...topicDetails].sort((a, b) => rank[a.status] - rank[b.status] || a.order - b.order)
  }, [])
  const [topic, setTopic] = useState(ordered[0].name)
  const [kind, setKind] = useState<'mix' | 'theory' | 'practice'>('mix')
  const [len, setLen] = useState(5)

  return (
    <Sheet open={open} onClose={onClose} title="Mashq intervyu">
      <div className="flex flex-col gap-5">
        <div>
          <div className="mb-2 text-[13px] font-medium text-ink-2">Mavzu</div>
          <div className="flex flex-wrap gap-2">
            {ordered.map((t) => (
              <button
                key={t.id}
                onClick={() => setTopic(t.name)}
                className={cx('inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3 text-[13.5px] transition-colors', topic === t.name ? 'border-accent bg-accent text-white' : 'border-line text-ink hover:bg-ground')}
              >
                <span className={cx('size-2 rounded-full', topic === t.name ? 'bg-white' : SEG[t.status])} />
                {t.name}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[12px] text-ink-3">Bo'shliq va qisman mavzular birinchi turibdi.</p>
        </div>
        <div>
          <div className="mb-2 text-[13px] font-medium text-ink-2">Savol turi</div>
          <div className="grid grid-cols-3 rounded-xl bg-line-soft p-1">
            {([['mix', 'Aralash'], ['theory', 'Nazariya'], ['practice', 'Amaliyot']] as const).map(([k, l]) => (
              <button key={k} onClick={() => setKind(k)} className={cx('h-10 rounded-lg text-[13.5px] font-medium', kind === k ? 'bg-surface text-ink shadow-[0_1px_2px_rgba(16,24,40,.08)]' : 'text-ink-3')}>{l}</button>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-2 flex justify-between text-[13px] font-medium text-ink-2">
            <span>Savollar soni</span>
            <span className="tnum text-ink">{len} ta · ~{len * 1.5} daq</span>
          </div>
          <input type="range" min={3} max={8} value={len} onChange={(e) => setLen(Number(e.target.value))} className="w-full accent-[#2563eb]" aria-label="Savollar soni" />
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-ground px-3 py-2.5 text-[12.5px] text-ink-2">
          <Lock size={15} className="shrink-0 text-ink-3" /> Natija faqat sizga ko'rinadi.
        </div>
        <Button size="lg" className="h-12 w-full" onClick={() => nav(`/me/interview?mode=practice&n=${len}&topic=${encodeURIComponent(topic)}`)}>
          <Mic size={18} /> Mashqni boshlash
        </Button>
      </div>
    </Sheet>
  )
}


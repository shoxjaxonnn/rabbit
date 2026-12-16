import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Check, CheckCircle2, Keyboard, Loader2, Mic, MicOff, Send, X } from 'lucide-react'
import { Button, MasteryPill, cx } from '../components/ui'
import { students, subject } from '../data/mock'
import { api, type EvaluatedTurn, type Question, type StoredResult } from '../lib/api'
import { LiveMic, Recorder } from '../lib/recorder'
import { syncLive } from '../lib/live'

type Status = 'ready' | 'connecting' | 'listening' | 'hearing' | 'transcribing' | 'thinking' | 'finishing' | 'done'
type Item =
  | { id: number; who: 'ai'; q: Question }
  | { id: number; who: 'me'; text: string }
  | { id: number; who: 'eval'; turn: EvaluatedTurn }
type NewItem = { who: 'ai'; q: Question } | { who: 'me'; text: string } | { who: 'eval'; turn: EvaluatedTurn }

const ME = students[1]

const STATUS_TEXT: Record<Status, string> = {
  ready: '',
  connecting: 'Ulanmoqda…',
  listening: 'Tinglayapman — gapiravering',
  hearing: 'Eshityapman…',
  transcribing: 'Matnga aylantirilmoqda…',
  thinking: 'AI javobingizni baholamoqda…',
  finishing: 'Natija va shaxsiy reja tayyorlanmoqda…',
  done: '',
}

export default function Interview() {
  const nav = useNavigate()
  const [params] = useSearchParams()
  const practice = params.get('mode') === 'practice'
  const focusTopic = params.get('topic')
  const total = Math.min(10, Math.max(3, Number(params.get('n')) || (practice ? 5 : 6)))

  const [status, setStatus] = useState<Status>('ready')
  const [items, setItems] = useState<Item[]>([])
  const [error, setError] = useState<string | null>(null)
  const [muted, setMuted] = useState(false)
  const [typing, setTyping] = useState(false)
  const [draft, setDraft] = useState('')
  const [saved, setSaved] = useState<StoredResult | null>(null)
  const [answered, setAnswered] = useState(0)
  const [currentId, setCurrentId] = useState<number | null>(null)

  const mic = useRef<LiveMic | null>(null)
  const current = useRef<Question | null>(null)
  const history = useRef<EvaluatedTurn[]>([])
  const busy = useRef(false)
  const mutedRef = useRef(false)
  const nextId = useRef(1)
  const glow = useRef<HTMLDivElement>(null)
  const bars = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)

  const push = (it: NewItem) => {
    const id = nextId.current++
    setItems((xs) => [...xs, { ...it, id } as Item])
    return id
  }
  const askNext = (q: Question) => {
    current.current = q
    setCurrentId(push({ who: 'ai', q }))
  }

  const listen = useCallback(() => {
    busy.current = false
    if (mic.current) mic.current.paused = mutedRef.current
    setStatus('listening')
  }, [])
  const hold = (s: Status) => {
    busy.current = true
    if (mic.current) mic.current.paused = true
    setStatus(s)
  }

  const finish = async () => {
    hold('finishing')
    try {
      const r = await api.finish(ME.id, ME.hemis, history.current, practice ? 'practice' : 'official')
      mic.current?.stop()
      mic.current = null
      void syncLive()
      setSaved(r)
      setStatus('done')
    } catch (e) {
      setError((e as Error).message)
      listen()
    }
  }

  const answer = async (text: string, audioId: string | null = null) => {
    const q = current.current
    if (!q || !text.trim()) return listen()
    push({ who: 'me', text })
    hold('thinking')
    const pending = { topic: q.topic, kind: q.kind, question: q.question, answer: text.trim() }
    try {
      const r = await api.turn(history.current, pending, { maxQuestions: total, focusTopic })
      const ev = r.evaluation ?? { verdict: 'partial' as const, scores: [], feedback: '' }
      const turn: EvaluatedTurn = { ...pending, verdict: ev.verdict, scores: ev.scores, feedback: ev.feedback, note: q.note, audioId }
      history.current = [...history.current, turn]
      setError(null)
      setAnswered(history.current.length)
      push({ who: 'eval', turn })
      if (!r.next) return void finish()
      askNext(r.next)
      listen()
    } catch (e) {
      setError(`${(e as Error).message}. Javobni qayta ayting.`)
      listen()
    }
  }

  const onSegment = async (wav: Blob) => {
    if (busy.current) return
    hold('transcribing')
    try {
      const { transcript, audioId } = await api.stt(wav)
      if (!transcript) { listen(); return }
      setError(null)
      await answer(transcript, audioId)
    } catch (e) {
      setError(`${(e as Error).message}. Klaviatura orqali yozishingiz mumkin.`)
      listen()
    }
  }
  const onSegmentRef = useRef(onSegment)
  useEffect(() => { onSegmentRef.current = onSegment })

  const start = async () => {
    setError(null)
    setStatus('connecting')
    busy.current = true
    try {
      if (Recorder.supported()) {
        const m = new LiveMic(
          (w) => void onSegmentRef.current(w),
          (s) => { if (!busy.current) setStatus(s === 'speaking' ? 'hearing' : 'listening') },
        )
        await m.start()
        m.paused = true
        mic.current = m
      } else setTyping(true)
    } catch {
      setTyping(true)
      setError('Mikrofonga ruxsat berilmadi — javoblarni yozib yuboring.')
    }
    try {
      const r = await api.turn([], null, { maxQuestions: total, focusTopic })
      if (r.next) askNext(r.next)
      listen()
    } catch (e) {
      setError((e as Error).message)
      busy.current = false
      setStatus('ready')
    }
  }

  // live glow + level bars driven straight from the analyser (no React re-render per frame)
  useEffect(() => {
    let raf = 0
    const tick = () => {
      raf = requestAnimationFrame(tick)
      const l = mic.current && !mic.current.paused ? mic.current.level : 0
      if (glow.current) {
        glow.current.style.opacity = String(0.55 + l * 0.45)
        glow.current.style.transform = `scale(${1 + l * 0.08})`
      }
      bars.current?.querySelectorAll<HTMLElement>('span').forEach((b, i) => {
        const k = [0.6, 1, 0.75, 0.9, 0.55][i % 5]
        b.style.transform = `scaleY(${0.25 + l * k * 1.6})`
      })
    }
    tick()
    return () => { cancelAnimationFrame(raf); mic.current?.stop() }
  }, [])

  useEffect(() => {
    mutedRef.current = muted
    if (mic.current) mic.current.paused = muted || busy.current
  }, [muted])
  useEffect(() => { scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' }) }, [items, status])

  const sendTyped = () => { const t = draft; setDraft(''); void answer(t) }
  const live = status === 'listening' || status === 'hearing'
  const working = status === 'transcribing' || status === 'thinking' || status === 'finishing' || status === 'connecting'

  if (status === 'done' && saved) {
    const r = saved.result
    return (
      <div className="flex min-h-[80vh] flex-col items-center justify-center gap-4 px-6 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-verified-soft text-verified"><CheckCircle2 size={34} aria-hidden /></span>
        <h1 className="text-[22px] font-semibold text-ink">{practice ? 'Mashq yakunlandi' : 'Diagnostika yakunlandi'}</h1>
        <div className="flex items-baseline gap-3">
          <span className="tnum text-[44px] font-bold tracking-tight text-ink">{r.verified}</span>
          <span className="text-[13.5px] text-ink-3">tasdiqlangan o'zlashtirish</span>
        </div>
        <p className="text-[14.5px] text-ink-2">{r.explanation}</p>
        <Button size="lg" className="mt-2 h-12 w-full" onClick={() => nav(`/me/result?id=${saved.id}`)}>Batafsil natija</Button>
      </div>
    )
  }

  return (
    <div className="relative flex h-[100dvh] flex-col bg-[#f7f8fa] sm:h-[calc(100vh-48px)]">
      <header className="flex items-center gap-2 px-3 pb-2 pt-3">
        <Link to="/me" aria-label="Yopish" className="flex size-11 items-center justify-center rounded-full text-ink-2 hover:bg-white"><X size={22} /></Link>
        <div className="mx-auto flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[14px] font-medium text-ink shadow-[0_1px_3px_rgba(16,24,40,0.06)]">
          {practice ? `Mashq${focusTopic ? ` · ${focusTopic}` : ''}` : 'Diagnostika'} · <span className="tnum">{Math.min(answered + 1, total)}/{total}</span>
        </div>
        <span className="size-11" />
      </header>
      <div className="mx-6 h-1 overflow-hidden rounded-full bg-line-soft">
        <div className="h-full rounded-full bg-gradient-to-r from-sky-400 to-accent transition-[width] duration-700" style={{ width: `${(answered / total) * 100}%` }} />
      </div>

      <div ref={scroller} className="flex-1 overflow-y-auto px-5 pb-48 pt-6">
        {status === 'ready' && (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
            <div className="text-[13px] font-medium uppercase tracking-wide text-ink-3">{subject.name}</div>
            <h1 className="max-w-[300px] text-[26px] font-semibold leading-tight text-ink">Jonli suhbatni boshlaymiz</h1>
            <p className="max-w-[300px] text-[14.5px] leading-relaxed text-ink-2">Mikrofon bir marta yoqiladi. Savolga ovoz chiqarib javob bering — jim bo'lsangiz, javob o'zi yuboriladi va keyingi savol chiqadi.</p>
          </div>
        )}

        <div className="flex flex-col gap-5">
          {items.map((it) => {
            if (it.who === 'me') return (
              <div key={it.id} className="ml-auto max-w-[85%] animate-[fade-in_.35s_ease-out] rounded-[28px] bg-[#ecedf0] px-5 py-3.5 text-[16px] leading-relaxed text-ink">{it.text}</div>
            )
            if (it.who === 'eval') return (
              <div key={it.id} className="flex animate-[fade-in_.35s_ease-out] items-start gap-2 text-[13.5px] leading-snug text-ink-2">
                <span className="shrink-0"><MasteryPill m={it.turn.verdict} /></span>
                {it.turn.feedback && <span className="pt-0.5">{it.turn.feedback}</span>}
              </div>
            )
            const latest = it.id === currentId
            return (
              <div key={it.id} className={cx('animate-[sheet-up_.45s_ease-out] transition-opacity', !latest && 'opacity-55')}>
                {it.q.note && latest && <p className="mb-2 text-[13px] leading-snug text-accent">{it.q.note}</p>}
                <div className="mb-1.5 text-[12px] font-medium text-ink-3">{it.q.topic} · {it.q.kind === 'theory' ? 'Nazariya' : 'Amaliyot'}</div>
                <p className={cx('leading-snug text-ink', latest ? 'text-[21px] font-medium' : 'text-[16px]')}>{it.q.question}</p>
              </div>
            )
          })}
        </div>

        {working && (
          <div className="mt-5 flex items-center gap-2 text-[14px] text-ink-3"><Loader2 size={16} className="motion-safe:animate-spin" /> {STATUS_TEXT[status]}</div>
        )}
        {error && <p role="alert" className="mt-5 rounded-2xl bg-gap-soft px-4 py-3 text-[13.5px] text-gap">{error}</p>}
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 px-4 pb-6">
        {live && !typing && <p className="text-[13.5px] font-medium text-ink-2">{muted ? "Mikrofon o'chirilgan" : STATUS_TEXT[status]}</p>}
        <div className="pointer-events-auto relative w-full max-w-[440px]">
          <div
            ref={glow}
            aria-hidden
            className={cx(
              'absolute -inset-3 rounded-[44px] bg-[radial-gradient(ellipse_at_50%_100%,#3b82f6_0%,#60a5fa_35%,rgba(147,197,253,0.6)_60%,transparent_75%)] blur-xl',
              (status === 'ready' || muted) && 'opacity-30',
            )}
          />
          <div className="relative flex h-[72px] items-center gap-1 rounded-[36px] bg-white/85 px-3 shadow-[0_8px_30px_rgba(37,99,235,0.25)] ring-1 ring-white backdrop-blur">
            {status === 'ready' ? (
              <button onClick={() => void start()} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-accent text-[16px] font-semibold text-white">
                <Mic size={20} /> Boshlash
              </button>
            ) : typing ? (
              <>
                <button aria-label="Ovozga qaytish" onClick={() => { setTyping(false); setMuted(false) }} disabled={!mic.current} className="flex size-12 items-center justify-center rounded-full text-ink-2 hover:bg-line-soft disabled:opacity-30"><Mic size={22} /></button>
                <input
                  autoFocus
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && draft.trim() && !working) sendTyped() }}
                  placeholder="Javobingizni yozing…"
                  className="h-12 min-w-0 flex-1 bg-transparent px-2 text-[16px] text-ink placeholder:text-ink-3 focus:outline-none"
                />
                <button aria-label="Yuborish" onClick={sendTyped} disabled={!draft.trim() || working} className="flex size-12 items-center justify-center rounded-full bg-accent text-white disabled:opacity-40"><Send size={18} /></button>
              </>
            ) : (
              <>
                <button aria-label="Yozib javob berish" onClick={() => { setTyping(true); setMuted(true) }} className="flex size-12 items-center justify-center rounded-full text-ink-2 hover:bg-line-soft"><Keyboard size={22} /></button>
                <div ref={bars} className="flex flex-1 items-center justify-center gap-1.5" aria-hidden>
                  {working ? <Loader2 size={22} className="text-accent motion-safe:animate-spin" /> : Array.from({ length: 5 }, (_, i) => (
                    <span key={i} className="h-8 w-1.5 origin-center rounded-full bg-gradient-to-b from-sky-400 to-accent" />
                  ))}
                </div>
                <button
                  aria-label="Javobim tayyor"
                  onClick={() => mic.current?.flush()}
                  disabled={status !== 'hearing'}
                  className="flex size-12 items-center justify-center rounded-full text-ink-2 hover:bg-line-soft disabled:opacity-30"
                ><Check size={22} /></button>
                <button
                  aria-label={muted ? 'Mikrofonni yoqish' : "Mikrofonni o'chirish"}
                  onClick={() => setMuted((m) => !m)}
                  className={cx('flex size-12 items-center justify-center rounded-full', muted ? 'bg-ink text-white' : 'text-ink-2 hover:bg-line-soft')}
                >{muted ? <MicOff size={22} /> : <Mic size={22} />}</button>
                <button aria-label="Tugatish" onClick={() => (answered ? void finish() : nav('/me'))} disabled={working} className="flex size-12 items-center justify-center rounded-full text-ink-2 hover:bg-line-soft disabled:opacity-30"><X size={22} /></button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

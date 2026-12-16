import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Info, Loader2, Mic, PenLine, RotateCcw, Send, Square, X } from 'lucide-react'
import { Button, MasteryPill, cx } from '../components/ui'
import { students, subject } from '../data/mock'
import { api, type EvaluatedTurn, type Question, type StoredResult } from '../lib/api'
import { Recorder } from '../lib/recorder'
import { syncLive } from '../lib/live'

type Phase = 'loading' | 'idle' | 'recording' | 'transcribing' | 'transcript' | 'evaluating' | 'finishing' | 'done'

const TOTAL_SEC = 600
const BARS = 21
const ME = students[1]

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

export default function Interview() {
  const nav = useNavigate()
  const [params] = useSearchParams()
  const practice = params.get('mode') === 'practice'
  const focusTopic = params.get('topic')
  const total = Math.min(10, Math.max(3, Number(params.get('n')) || (practice ? 5 : 6)))

  const [phase, setPhase] = useState<Phase>('loading')
  const [current, setCurrent] = useState<Question | null>(null)
  const [history, setHistory] = useState<EvaluatedTurn[]>([])
  const [answer, setAnswer] = useState('')
  const [textMode, setTextMode] = useState(!Recorder.supported())
  const [error, setError] = useState<string | null>(null)
  const [retry, setRetry] = useState<(() => void) | null>(null)
  const [elapsed, setElapsed] = useState(0)
  const [recSec, setRecSec] = useState(0)
  const [levels, setLevels] = useState<number[]>(() => Array(BARS).fill(0.1))
  const [saved, setSaved] = useState<StoredResult | null>(null)
  const rec = useRef<Recorder | null>(null)
  const downAt = useRef(0)
  const started = useRef(false)

  const fail = (msg: string, again: () => void) => { setError(msg); setRetry(() => again) }

  // first question
  const begin = useCallback(async () => {
    setError(null)
    setPhase('loading')
    try {
      const r = await api.turn([], null, { maxQuestions: total, focusTopic })
      setCurrent(r.next)
      setPhase('idle')
    } catch (e) {
      fail((e as Error).message, () => void begin())
    }
  }, [total, focusTopic])

  useEffect(() => {
    if (started.current) return
    started.current = true
    void begin()
    return () => rec.current?.cancel()
  }, [begin])

  // overall clock
  useEffect(() => {
    if (phase === 'done' || phase === 'loading') return
    const t = window.setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => window.clearInterval(t)
  }, [phase])

  // recording timer + live level meter
  useEffect(() => {
    if (phase !== 'recording') return
    const a = window.setInterval(() => setRecSec((s) => s + 1), 1000)
    const b = window.setInterval(() => {
      const l = rec.current?.level() ?? 0
      setLevels((prev) => [...prev.slice(1), 0.1 + l * 0.9])
    }, 80)
    return () => { window.clearInterval(a); window.clearInterval(b) }
  }, [phase])

  const startRec = async () => {
    setError(null)
    try {
      rec.current = new Recorder()
      await rec.current.start()
      setRecSec(0)
      setPhase('recording')
    } catch {
      setTextMode(true)
      setError("Mikrofonga ruxsat berilmadi. Javobni yozib yuborishingiz mumkin.")
    }
  }

  const stopRec = async () => {
    const r = rec.current
    if (!r) return
    setPhase('transcribing')
    try {
      const wav = await r.stop()
      const { transcript } = await api.stt(wav)
      if (!transcript) {
        setPhase('idle')
        setError("Ovoz aniqlanmadi. Yana bir bor balandroq gapirib ko'ring.")
        return
      }
      setAnswer(transcript)
      setPhase('transcript')
    } catch (e) {
      setPhase('idle')
      setTextMode(true)
      setError(`${(e as Error).message}. Javobni yozib yuborishingiz mumkin.`)
    } finally {
      rec.current = null
    }
  }

  const onDown = () => {
    if (phase === 'recording') { void stopRec(); return }
    if (phase !== 'idle') return
    downAt.current = Date.now()
    void startRec()
  }
  const onUp = () => {
    // hold-to-talk: a long press stops on release; a short tap toggles
    if (phase === 'recording' && downAt.current && Date.now() - downAt.current > 600) void stopRec()
    downAt.current = 0
  }

  const finish = async (hist: EvaluatedTurn[]) => {
    setPhase('finishing')
    try {
      const r = await api.finish(ME.id, ME.hemis, hist, practice ? 'practice' : 'official')
      setSaved(r)
      void syncLive()
      setPhase('done')
    } catch (e) {
      fail((e as Error).message, () => void finish(hist))
    }
  }

  const submit = async (text: string) => {
    if (!current || !text.trim()) return
    setError(null)
    setPhase('evaluating')
    const pending = { topic: current.topic, kind: current.kind, question: current.question, answer: text.trim() }
    try {
      const r = await api.turn(history, pending, { maxQuestions: total, focusTopic })
      const ev = r.evaluation ?? { verdict: 'partial' as const, scores: [], feedback: '' }
      const hist = [...history, { ...pending, verdict: ev.verdict, scores: ev.scores, feedback: ev.feedback, note: current.note }]
      setHistory(hist)
      setAnswer('')
      if (!r.next) { void finish(hist); return }
      setCurrent(r.next)
      setPhase('idle')
    } catch (e) {
      setPhase('transcript')
      setAnswer(text)
      fail((e as Error).message, () => void submit(text))
    }
  }

  const last = history[history.length - 1]
  const qNo = Math.min(history.length + 1, total)

  if (phase === 'done' && saved) {
    const r = saved.result
    return (
      <div className="flex min-h-[80vh] flex-col items-center justify-center gap-4 px-6 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-verified-soft text-verified">
          <CheckCircle2 size={34} aria-hidden />
        </span>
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
    <div className="flex min-h-screen flex-col sm:min-h-[calc(100vh-48px)]">
      <header className="border-b border-line-soft px-4 pb-3 pt-4">
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <div className="truncate text-[15px] font-semibold text-ink">{subject.name}</div>
            {practice ? (
              <span className="mt-1 inline-flex rounded-full bg-hidden-soft px-2 py-0.5 text-[12px] font-medium text-hidden">Mashq{focusTopic ? ` · ${focusTopic}` : ''} · faqat siz ko'rasiz</span>
            ) : (
              <span className="mt-1 inline-flex rounded-full bg-accent-soft px-2 py-0.5 text-[12px] font-medium text-accent">Rasmiy diagnostika</span>
            )}
          </div>
          <Link to="/me" aria-label="Yopish" className="flex size-11 items-center justify-center rounded-lg text-ink-2 hover:bg-line-soft">
            <X size={22} aria-hidden />
          </Link>
        </div>
        <div className="mt-3 flex items-center justify-between text-[13px] text-ink-2">
          <span className="tnum font-medium">Savol {qNo} / {total}</span>
          <span className="tnum text-ink-3">{fmt(elapsed)} / {fmt(TOTAL_SEC)}</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line-soft">
          <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${(history.length / total) * 100}%` }} />
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-4 px-4 pb-4 pt-5">
        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-gap-soft px-3 py-2.5 text-[13.5px] text-red-900">
            <AlertCircle size={16} className="mt-0.5 shrink-0 text-gap" />
            <span className="flex-1">{error}</span>
            {retry && <button onClick={() => { const f = retry; setRetry(null); f() }} className="shrink-0 font-semibold text-gap underline underline-offset-2">Qayta</button>}
          </div>
        )}

        {phase === 'loading' && !error && (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-ink-2">
            <Loader2 size={26} className="text-accent motion-safe:animate-spin" />
            <p className="text-[14.5px]">AI birinchi savolni tayyorlamoqda…</p>
          </div>
        )}

        {last && phase !== 'loading' && phase !== 'finishing' && (
          <div className="rounded-xl border border-line bg-ground px-3.5 py-2.5">
            <div className="flex items-center gap-2 text-[12.5px] text-ink-3">
              Oldingi javob · {last.topic} <span className="ml-auto"><MasteryPill m={last.verdict} /></span>
            </div>
            {last.feedback && <p className="mt-1 text-[13px] leading-snug text-ink-2">{last.feedback}</p>}
          </div>
        )}

        {current?.note && phase !== 'loading' && (
          <div className="flex items-start gap-2 rounded-xl border border-accent/20 bg-accent-soft px-3 py-2.5 text-[13.5px] text-accent">
            <Info size={16} className="mt-0.5 shrink-0" aria-hidden /> {current.note}
          </div>
        )}

        {current && phase !== 'loading' && phase !== 'finishing' && (
          <>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-line-soft px-2.5 py-1 text-[12.5px] font-medium text-ink-2">{current.topic}</span>
              <span className="rounded-full bg-line-soft px-2.5 py-1 text-[12.5px] font-medium text-ink-2">{current.kind === 'theory' ? 'Nazariya' : 'Amaliyot'}</span>
            </div>
            <h1 className="text-[20px] font-semibold leading-snug text-ink">{current.question}</h1>
          </>
        )}

        {(phase === 'transcript' || phase === 'evaluating') && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ans" className="text-[12.5px] font-medium text-ink-3">Javobingiz (kerak bo'lsa tuzating)</label>
            <textarea
              id="ans"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              disabled={phase === 'evaluating'}
              rows={4}
              className="w-full rounded-xl border border-line bg-ground px-4 py-3 text-[15px] leading-relaxed text-ink focus:border-accent focus:bg-surface focus:outline-none disabled:opacity-70"
            />
            {phase === 'transcript' && (
              <button onClick={() => { setAnswer(''); setPhase('idle') }} className="inline-flex min-h-[44px] items-center gap-1.5 self-start text-[13.5px] font-medium text-accent">
                <RotateCcw size={15} aria-hidden /> Qayta yozib olish
              </button>
            )}
          </div>
        )}

        {textMode && phase === 'idle' && (
          <div className="flex flex-col gap-2">
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              rows={4}
              placeholder="Javobingizni shu yerga yozing…"
              className="w-full rounded-xl border border-line bg-surface p-3 text-[15px] text-ink placeholder:text-ink-3 focus:border-accent focus:outline-none"
            />
            <Button size="lg" className="h-12" disabled={!answer.trim()} onClick={() => void submit(answer)}>
              <Send size={16} aria-hidden /> Yuborish
            </Button>
          </div>
        )}

        {phase === 'finishing' && (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-ink-2">
            <Loader2 size={26} className="text-accent motion-safe:animate-spin" />
            <p className="text-[14.5px]">Natija va shaxsiy reja tayyorlanmoqda…</p>
          </div>
        )}
      </main>

      <footer className="sticky bottom-0 flex flex-col items-center gap-3 border-t border-line-soft bg-surface px-4 pb-5 pt-4">
        {phase === 'idle' && !textMode && (
          <>
            <p className="text-[14px] text-ink-2">Bosib gapiring yoki bir marta bosing</p>
            <MicButton recording={false} onDown={onDown} onUp={onUp} />
            <button onClick={() => setTextMode(true)} className="inline-flex min-h-[44px] items-center gap-1.5 text-[13px] text-ink-3 underline underline-offset-2">
              <PenLine size={14} aria-hidden /> Mikrofon ishlamayaptimi? Yozib javob bering
            </button>
          </>
        )}
        {phase === 'idle' && textMode && Recorder.supported() && (
          <button onClick={() => setTextMode(false)} className="inline-flex min-h-[44px] items-center gap-1.5 text-[13px] text-ink-3 underline underline-offset-2">
            <Mic size={14} aria-hidden /> Ovozda javob berish
          </button>
        )}
        {phase === 'recording' && (
          <>
            <div className="flex items-center gap-2 text-[14px] font-medium text-gap">
              <span className="size-2 rounded-full bg-gap motion-safe:animate-pulse" />
              <span className="tnum">{fmt(recSec)}</span>
              <span className="font-normal text-ink-3">Tinglayapman…</span>
            </div>
            <div className="flex h-8 items-center gap-1" aria-hidden>
              {levels.map((l, i) => (
                <div key={i} className="w-1 rounded-full bg-gap/70 transition-[height] duration-75" style={{ height: `${l * 100}%` }} />
              ))}
            </div>
            <MicButton recording onDown={onDown} onUp={onUp} />
            <p className="text-[12.5px] text-ink-3">Tugatish uchun qo'yib yuboring yoki yana bosing</p>
          </>
        )}
        {phase === 'transcribing' && (
          <div className="flex min-h-[96px] items-center gap-2 text-[14.5px] text-ink-2">
            <Loader2 size={18} className="motion-safe:animate-spin" aria-hidden /> Matnga aylantirilmoqda…
          </div>
        )}
        {phase === 'transcript' && (
          <Button size="lg" className="h-12 w-full" disabled={!answer.trim()} onClick={() => void submit(answer)}>
            <Send size={16} aria-hidden /> Javobni yuborish
          </Button>
        )}
        {phase === 'evaluating' && (
          <div className="flex min-h-[96px] items-center gap-2 text-[14.5px] text-ink-2">
            <Loader2 size={18} className="motion-safe:animate-spin" aria-hidden /> AI javobni baholamoqda…
          </div>
        )}
      </footer>
    </div>
  )
}

function MicButton({ recording, onDown, onUp }: { recording: boolean; onDown: () => void; onUp: () => void }) {
  return (
    <div className="relative flex size-24 items-center justify-center">
      {recording && <span className="absolute inset-0 rounded-full bg-gap/30 motion-safe:animate-ping" aria-hidden />}
      <button
        type="button"
        aria-label={recording ? "Yozishni to'xtatish" : 'Javob yozish'}
        onPointerDown={(e) => { e.preventDefault(); onDown() }}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) { onDown(); onUp() } } }}
        className={cx(
          'relative flex size-20 touch-none select-none items-center justify-center rounded-full text-white shadow-sm transition-colors',
          recording ? 'bg-gap ring-4 ring-gap/30' : 'bg-accent hover:bg-accent-hover',
        )}
      >
        {recording ? <Square size={26} fill="currentColor" aria-hidden /> : <Mic size={32} aria-hidden />}
      </button>
    </div>
  )
}

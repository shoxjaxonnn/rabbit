import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircle2, Info, Loader2, Mic, PenLine, RotateCcw, Send, Square, X } from 'lucide-react'
import { Button, cx } from '../components/ui'
import { sampleInterview, subject } from '../data/mock'

type Phase = 'idle' | 'recording' | 'transcribing' | 'transcript' | 'evaluating' | 'done'

const STEP_MS = 900
const TOTAL_SEC = 600
const BARS = 21

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

export default function Interview() {
  const [params] = useSearchParams()
  const practice = params.get('mode') === 'practice'
  const practiceTopic = params.get('topic')
  const total = sampleInterview.length
  const [idx, setIdx] = useState(0)
  const [phase, setPhase] = useState<Phase>('idle')
  const [elapsed, setElapsed] = useState(0)
  const [recSec, setRecSec] = useState(0)
  const [levels, setLevels] = useState<number[]>(() => Array(BARS).fill(0.15))
  const [textMode, setTextMode] = useState(false)
  const [typed, setTyped] = useState('')
  const [answer, setAnswer] = useState('')
  const [bridge, setBridge] = useState<string | null>(null)
  const downAt = useRef(0)
  const timers = useRef<number[]>([])

  const q = sampleInterview[Math.min(idx, total - 1)]

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }, [])

  useEffect(() => {
    const list = timers.current
    return () => list.forEach((t) => window.clearTimeout(t))
  }, [])

  // overall clock
  useEffect(() => {
    if (phase === 'done') return
    const t = window.setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => window.clearInterval(t)
  }, [phase])

  // recording timer + level bars
  useEffect(() => {
    if (phase !== 'recording') return
    setRecSec(0)
    const a = window.setInterval(() => setRecSec((s) => s + 1), 1000)
    const b = window.setInterval(() => setLevels(Array.from({ length: BARS }, () => 0.15 + Math.random() * 0.85)), 120)
    return () => { window.clearInterval(a); window.clearInterval(b) }
  }, [phase])

  const startRec = () => { setPhase('recording') }
  const stopRec = () => {
    setPhase('transcribing')
    later(() => { setAnswer(q.transcript); setPhase('transcript') }, STEP_MS)
  }

  const onDown = () => {
    if (phase === 'recording') { stopRec(); return }
    if (phase !== 'idle') return
    downAt.current = Date.now()
    startRec()
  }
  const onUp = () => {
    // hold-to-talk: long press releases to stop; short tap leaves recording on (tap-to-toggle)
    if (phase === 'recording' && downAt.current && Date.now() - downAt.current > 500) stopRec()
    downAt.current = 0
  }

  const submit = (text: string) => {
    setAnswer(text)
    setPhase('evaluating')
    const nextIdx = idx + 1
    const next = sampleInterview[nextIdx]
    setBridge(next?.note ? sampleInterview[0].topic : null)
    later(() => {
      if (nextIdx >= total) { setPhase('done'); return }
      setIdx(nextIdx)
      setBridge(null)
      setAnswer('')
      setTyped('')
      setTextMode(false)
      setPhase('idle')
    }, next?.note ? STEP_MS + 800 : STEP_MS)
  }

  const redo = () => { setAnswer(''); setPhase('idle') }

  if (phase === 'done') {
    return (
      <div className="flex min-h-[80vh] flex-col items-center justify-center gap-4 px-6 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-verified-soft text-verified">
          <CheckCircle2 size={34} aria-hidden />
        </span>
        <h1 className="text-[22px] font-semibold text-ink">Diagnostika yakunlandi</h1>
        <p className="text-[14.5px] text-ink-2">Rahmat, yaxshi ishladingiz. Natijalaringiz tayyor.</p>
        <Link to="/me/result" className="mt-2 block w-full">
          <Button size="lg" className="h-12 w-full">Natijani ko'rish</Button>
        </Link>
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
              <span className="mt-1 inline-flex rounded-full bg-hidden-soft px-2 py-0.5 text-[12px] font-medium text-hidden">Mashq{practiceTopic ? ` · ${practiceTopic}` : ''} · faqat siz ko'rasiz</span>
            ) : (
              <span className="mt-1 inline-flex rounded-full bg-accent-soft px-2 py-0.5 text-[12px] font-medium text-accent">Rasmiy diagnostika</span>
            )}
          </div>
          <Link to="/me" aria-label="Yopish" className="flex size-11 items-center justify-center rounded-lg text-ink-2 hover:bg-line-soft">
            <X size={22} aria-hidden />
          </Link>
        </div>
        <div className="mt-3 flex items-center justify-between text-[13px] text-ink-2">
          <span className="tnum font-medium">Savol {Math.min(idx + 1, total)} / {total}</span>
          <span className="tnum text-ink-3">{fmt(252 + elapsed)} / {fmt(TOTAL_SEC)}</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line-soft">
          <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${(idx / total) * 100 + (phase === 'idle' ? 0 : 100 / total / 2)}%` }} />
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-4 px-4 pb-4 pt-5">
        {phase === 'evaluating' && bridge ? (
          <div className="flex items-center gap-2 rounded-lg border border-line bg-accent-soft px-3 py-2.5 text-[13.5px] text-accent">
            <Info size={16} className="shrink-0" aria-hidden />
            Oldingi mavzuga qaytilmoqda: {bridge}
          </div>
        ) : null}

        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-line-soft px-2.5 py-1 text-[12.5px] font-medium text-ink-2">{q.topic}</span>
          <span className="rounded-full bg-line-soft px-2.5 py-1 text-[12.5px] font-medium text-ink-2">{q.kind === 'theory' ? 'Nazariya' : 'Amaliyot'}</span>
        </div>
        <h1 className="text-[20px] font-semibold leading-snug text-ink">{q.question}</h1>

        {(phase === 'transcript' || phase === 'evaluating') && answer && (
          <div className="rounded-xl border border-line bg-ground px-4 py-3">
            <p className="text-[14.5px] leading-relaxed text-ink">{answer}</p>
            {phase === 'transcript' && (
              <button onClick={redo} className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 text-[13.5px] font-medium text-accent">
                <RotateCcw size={15} aria-hidden /> Qayta yozish
              </button>
            )}
          </div>
        )}

        {textMode && phase === 'idle' && (
          <div className="flex flex-col gap-2">
            <textarea
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              rows={4}
              placeholder="Javobingizni shu yerga yozing…"
              className="w-full rounded-xl border border-line bg-surface p-3 text-[15px] text-ink placeholder:text-ink-3"
            />
            <Button size="lg" className="h-12" disabled={!typed.trim()} onClick={() => submit(typed.trim())}>
              <Send size={16} aria-hidden /> Yuborish
            </Button>
          </div>
        )}
      </main>

      <footer className="sticky bottom-0 flex flex-col items-center gap-3 border-t border-line-soft bg-surface px-4 pb-5 pt-4">
        {phase === 'idle' && !textMode && (
          <>
            <p className="text-[14px] text-ink-2">Javob berish uchun bosib turing</p>
            <MicButton recording={false} onDown={onDown} onUp={onUp} />
            <button onClick={() => setTextMode(true)} className="inline-flex min-h-[44px] items-center gap-1.5 text-[13px] text-ink-3 underline underline-offset-2">
              <PenLine size={14} aria-hidden /> Mikrofon ishlamayaptimi? Yozib javob bering
            </button>
          </>
        )}
        {phase === 'idle' && textMode && (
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
                <div key={i} className="w-1 rounded-full bg-gap/70 transition-[height] duration-100" style={{ height: `${l * 100}%` }} />
              ))}
            </div>
            <MicButton recording onDown={onDown} onUp={onUp} />
            <p className="text-[12.5px] text-ink-3">Qo'yib yuboring yoki tugmani yana bosing</p>
          </>
        )}
        {phase === 'transcribing' && (
          <div className="flex min-h-[96px] items-center gap-2 text-[14.5px] text-ink-2">
            <Loader2 size={18} className="motion-safe:animate-spin" aria-hidden /> Matnga aylantirilmoqda…
          </div>
        )}
        {phase === 'transcript' && (
          <Button size="lg" className="h-12 w-full" onClick={() => submit(answer)}>
            <Send size={16} aria-hidden /> Javobni yuborish
          </Button>
        )}
        {phase === 'evaluating' && (
          <div className="flex min-h-[96px] items-center gap-2 text-[14.5px] text-ink-2">
            <Loader2 size={18} className="motion-safe:animate-spin" aria-hidden /> AI tahlil qilmoqda…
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

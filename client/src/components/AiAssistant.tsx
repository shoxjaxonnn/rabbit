import { Check, Loader2, Mic, Pencil, Save, Send, Sparkles, Square } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { SUGGESTIONS, type PlanStep } from '../data/assistant'
import { api } from '../lib/api'
import { Recorder } from '../lib/recorder'
import type { Student } from '../data/mock'
import { Button, cx } from './ui'

type Msg =
  | { id: number; role: 'user'; text: string }
  | { id: number; role: 'ai'; kind: 'text'; text: string }
  | { id: number; role: 'ai'; kind: 'plan'; steps: PlanStep[] }

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

function fmt(sec: number) {
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`
}

function PlanCard({ initial }: { initial: PlanStep[] }) {
  const [steps, setSteps] = useState<PlanStep[]>(initial)
  const [editing, setEditing] = useState(false)
  const [saved, setSaved] = useState(false)
  const [sent, setSent] = useState(false)

  const update = (i: number, key: 'why' | 'how', v: string) =>
    setSteps((p) => p.map((s, idx) => (idx === i ? { ...s, [key]: v } : s)))

  const fieldCls = 'mt-1 w-full rounded-md border border-line bg-surface px-2 py-1 text-[12.5px] text-ink focus:border-accent focus:outline-none'

  return (
    <div className="rounded-xl border border-line bg-ground p-3.5">
      <div className="mb-2.5 flex items-center gap-2">
        <h3 className="text-[13.5px] font-semibold text-ink">Individual reja</h3>
        <span className="tnum ml-auto text-[12px] text-ink-3">{steps.reduce((a, s) => a + s.weeks, 0)} hafta</span>
      </div>
      <ol className="flex flex-col gap-2.5">
        {steps.map((s, i) => (
          <li key={s.topic} className="flex gap-2.5 rounded-lg border border-line-soft bg-surface p-2.5">
            <span className="tnum flex size-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[12px] font-semibold text-accent">{i + 1}</span>
            <div className="min-w-0 flex-1 text-[12.5px]">
              <div className="flex items-baseline gap-2">
                <span className="font-semibold text-ink">{s.topic}</span>
                <span className="tnum ml-auto shrink-0 text-ink-3">{s.weeks} hafta</span>
              </div>
              {editing ? (
                <>
                  <input aria-label={`${s.topic}: sabab`} value={s.why} onChange={(e) => update(i, 'why', e.target.value)} className={fieldCls} />
                  <input aria-label={`${s.topic}: usul`} value={s.how} onChange={(e) => update(i, 'how', e.target.value)} className={fieldCls} />
                </>
              ) : (
                <>
                  <p className="mt-0.5 text-ink-2">{s.why}</p>
                  <p className="mt-0.5 text-ink-3">{s.how}</p>
                </>
              )}
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-2.5 text-[12px] text-ink-3">Mavzular faqat fan sillabusidan olindi.</p>

      {sent ? (
        <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-verified-soft px-3 py-2 text-[13px] font-medium text-verified" role="status">
          <Check size={15} /> Talabaga yuborildi
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button size="sm" variant="secondary" className={FOCUS} onClick={() => { setEditing((e) => !e); setSaved(false) }}>
            <Pencil size={13} /> {editing ? 'Tahrirni yopish' : 'Tahrirlash'}
          </Button>
          <Button size="sm" variant="secondary" className={FOCUS} onClick={() => { setEditing(false); setSaved(true) }}>
            <Save size={13} /> Saqlash
          </Button>
          <Button size="sm" className={cx('ml-auto', FOCUS)} onClick={() => { setEditing(false); setSent(true) }}>
            <Send size={13} /> Talabaga yuborish
          </Button>
          {saved && <span className="basis-full text-[12px] text-verified" role="status">Reja saqlandi.</span>}
        </div>
      )}
    </div>
  )
}

export default function AiAssistant({ student }: { student: Student }) {
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [draft, setDraft] = useState('')
  const [pending, setPending] = useState(false)
  const [recording, setRecording] = useState(false)
  const [secs, setSecs] = useState(0)
  const nextId = useRef(1)
  const timer = useRef<number | undefined>(undefined)
  const tick = useRef<number | undefined>(undefined)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => () => { window.clearTimeout(timer.current); window.clearInterval(tick.current); rec.current?.cancel() }, [])
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }, [msgs, pending])

  const send = useCallback((text: string) => {
    const t = text.trim()
    if (!t || pending) return
    setMsgs((m) => [...m, { id: nextId.current++, role: 'user', text: t }])
    setDraft('')
    setPending(true)
    api.assistant(t, student)
      .then((r) => {
        const out: Msg[] = [{ id: nextId.current++, role: 'ai', kind: 'text', text: r.text }]
        if (r.kind === 'plan' && r.plan.length) out.push({ id: nextId.current++, role: 'ai', kind: 'plan', steps: r.plan })
        setMsgs((m) => [...m, ...out])
      })
      .catch((e: Error) => setMsgs((m) => [...m, { id: nextId.current++, role: 'ai', kind: 'text', text: `Xatolik: ${e.message}` }]))
      .finally(() => setPending(false))
  }, [pending, student])

  const rec = useRef<Recorder | null>(null)
  const [transcribing, setTranscribing] = useState(false)
  const [micError, setMicError] = useState<string | null>(null)

  const toggleMic = async () => {
    setMicError(null)
    if (recording) {
      window.clearInterval(tick.current)
      setRecording(false)
      setTranscribing(true)
      try {
        const wav = await rec.current!.stop()
        const { transcript } = await api.stt(wav)
        if (transcript) setDraft(transcript)
        else setMicError('Ovoz aniqlanmadi')
      } catch (e) {
        setMicError((e as Error).message)
      } finally {
        rec.current = null
        setTranscribing(false)
      }
    } else {
      try {
        rec.current = new Recorder()
        await rec.current.start()
      } catch {
        setMicError('Mikrofonga ruxsat berilmadi')
        return
      }
      setSecs(0)
      setRecording(true)
      tick.current = window.setInterval(() => setSecs((s) => s + 1), 1000)
    }
  }

  return (
    <section className="flex h-[calc(100vh-148px)] min-h-[480px] flex-col rounded-xl border border-line bg-surface">
      <header className="flex items-center gap-2 border-b border-line-soft px-5 py-3.5">
        <span className="flex size-6 items-center justify-center rounded-md bg-accent-soft text-accent"><Sparkles size={14} /></span>
        <h2 className="text-[14.5px] font-semibold text-ink">AI yordamchi</h2>
        <span className="ml-auto truncate text-[12px] text-ink-3">{student.name}</span>
      </header>

      <div className="flex-1 overflow-y-auto px-5 py-4" aria-live="polite">
        {msgs.length === 0 && !pending ? (
          <div>
            <p className="text-[13px] leading-relaxed text-ink-2">
              {student.name} haqidagi signallar asosida savol bering yoki tayyor so'rovlardan birini tanlang.
            </p>
            <div className="mt-3 flex flex-col gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className={cx('rounded-lg border border-line bg-surface px-3 py-2 text-left text-[13px] text-ink hover:border-accent hover:bg-accent-soft transition-colors', FOCUS)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {msgs.map((m) =>
              m.role === 'user' ? (
                <div key={m.id} className="ml-8 self-end rounded-xl rounded-br-sm bg-accent px-3 py-2 text-[13px] text-white">{m.text}</div>
              ) : m.kind === 'plan' ? (
                <PlanCard key={m.id} initial={m.steps} />
              ) : (
                <div key={m.id} className="mr-6 rounded-xl rounded-bl-sm bg-ground px-3 py-2.5 text-[13px] leading-relaxed text-ink-2">{m.text}</div>
              ),
            )}
            {pending && (
              <div className="flex items-center gap-2 text-[13px] text-ink-3" role="status">
                <Loader2 size={14} className="animate-spin" /> Tahlil qilinmoqda…
              </div>
            )}
            <div ref={endRef} />
          </div>
        )}
      </div>

      <div className="border-t border-line-soft p-3">
        {transcribing && (
          <div className="mb-2 flex items-center gap-2 rounded-lg bg-ground px-3 py-1.5 text-[12.5px] text-ink-2" role="status">
            <Loader2 size={13} className="animate-spin" /> Matnga aylantirilmoqda…
          </div>
        )}
        {micError && <div className="mb-2 rounded-lg bg-gap-soft px-3 py-1.5 text-[12.5px] text-gap" role="alert">{micError}</div>}
        {recording && (
          <div className="mb-2 flex items-center gap-2 rounded-lg bg-gap-soft px-3 py-1.5 text-[12.5px] font-medium text-gap" role="status">
            <span className="size-2 animate-pulse rounded-full bg-gap" />
            Tinglanmoqda…
            <span className="tnum ml-auto">{fmt(secs)}</span>
          </div>
        )}
        <div className="flex items-end gap-2">
          <textarea
            rows={2}
            value={draft}
            disabled={recording}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(draft) } }}
            placeholder="Savol yoki topshiriq yozing"
            aria-label="AI yordamchiga so'rov"
            className="min-h-[44px] flex-1 resize-none rounded-lg border border-line bg-surface px-3 py-2 text-[13px] placeholder:text-ink-3 focus:border-accent focus:outline-none disabled:bg-ground"
          />
          <button
            onClick={() => void toggleMic()}
            aria-label={recording ? "Yozishni to'xtatish" : 'Ovoz bilan yozish'}
            aria-pressed={recording}
            disabled={pending || transcribing}
            className={cx('flex size-9 shrink-0 items-center justify-center rounded-lg border transition-colors disabled:opacity-50', FOCUS, recording ? 'border-gap bg-gap text-white' : 'border-line bg-surface text-ink-2 hover:bg-ground')}
          >
            {recording ? <Square size={14} /> : <Mic size={16} />}
          </button>
          <Button onClick={() => send(draft)} disabled={!draft.trim() || pending || recording} aria-label="Yuborish" className={cx('w-9 px-0', FOCUS)}>
            <Send size={15} />
          </Button>
        </div>
      </div>
    </section>
  )
}

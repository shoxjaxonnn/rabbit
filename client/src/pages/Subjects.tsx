import { CheckCircle2, FileText, Loader2, Sparkles, Trash2, Upload, X, BookOpen } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button, Card, PageHeader, cx } from '../components/ui'
import { topics as mockTopics, type Topic } from '../data/mock'
import { api } from '../lib/api'

interface Subj { id: string; name: string; note: string; ready: boolean }
const SUBJECTS: Subj[] = [
  { id: 'prog', name: 'Dasturlash asoslari', note: '9 mavzu, tasdiqlangan', ready: true },
  { id: 'math', name: 'Diskret tuzilmalar', note: '12 mavzu, tasdiqlangan', ready: true },
  { id: 'phys', name: 'Elektronika va sxemotexnika', note: '10 mavzu, tasdiqlangan', ready: true },
  { id: 'db', name: "Ma'lumotlar bazasini boshqarish tizimlari", note: "Sillabus yo'q", ready: false },
]

const NODE_W = 132
const NODE_H = 46
const COL = 176
const ROW = 66

function layout(list: Topic[]) {
  const depth: Record<string, number> = {}
  const calc = (t: Topic): number => {
    if (depth[t.id] !== undefined) return depth[t.id]
    const ps = t.prereq.map((id) => list.find((x) => x.id === id)).filter((x): x is Topic => !!x)
    depth[t.id] = ps.length ? Math.max(...ps.map(calc)) + 1 : 0
    return depth[t.id]
  }
  list.forEach(calc)
  const used: Record<number, number> = {}
  const pos: Record<string, { x: number; y: number }> = {}
  list.forEach((t) => {
    const d = depth[t.id]
    const r = used[d] ?? 0
    used[d] = r + 1
    pos[t.id] = { x: 12 + d * COL, y: 12 + r * ROW }
  })
  const cols = Math.max(...Object.values(depth)) + 1
  const rows = Math.max(...Object.values(used))
  return { pos, width: 24 + (cols - 1) * COL + NODE_W, height: 24 + (rows - 1) * ROW + NODE_H }
}

function TopicGraph({ list }: { list: Topic[] }) {
  const { pos, width, height } = useMemo(() => layout(list), [list])
  return (
    <div className="overflow-x-auto">
      <div className="relative" style={{ width, height }}>
        <svg width={width} height={height} className="absolute inset-0" aria-hidden>
          {list.flatMap((t) => t.prereq.map((p) => {
            const a = pos[p]; const b = pos[t.id]
            if (!a || !b) return null
            const x1 = a.x + NODE_W; const y1 = a.y + NODE_H / 2
            const x2 = b.x; const y2 = b.y + NODE_H / 2
            const mx = (x1 + x2) / 2
            return <path key={`${p}-${t.id}`} d={`M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`} fill="none" stroke="#c7ccd4" strokeWidth="1.5" />
          }))}
        </svg>
        {list.map((t) => (
          <div
            key={t.id}
            title={t.name}
            style={{ left: pos[t.id].x, top: pos[t.id].y, width: NODE_W, height: NODE_H }}
            className="absolute flex items-center gap-2 rounded-lg border border-line bg-surface px-2.5 text-[12.5px] font-medium text-ink hover:border-accent/50 hover:bg-accent-soft"
          >
            <span className="tnum flex size-5 shrink-0 items-center justify-center rounded-full bg-line-soft text-[11px] text-ink-2">{t.order}</span>
            <span className="line-clamp-2 leading-tight">{t.name}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

type Phase = 'idle' | 'loading' | 'review' | 'done'

export default function Subjects() {
  const [active, setActive] = useState('prog')
  const [phase, setPhase] = useState<Phase>('idle')
  const [paste, setPaste] = useState(false)
  const [text, setText] = useState('')
  const [fileName, setFileName] = useState<string | null>(null)
  const [draft, setDraft] = useState<Topic[]>([])
  const [qCount, setQCount] = useState(0)
  const [err, setErr] = useState<string | null>(null)
  const [fileText, setFileText] = useState('')

  const subj = SUBJECTS.find((s) => s.id === active) ?? SUBJECTS[0]
  const nameOf = (id: string) => draft.find((t) => t.id === id)?.name ?? id
  const canAnalyze = paste ? text.trim().length > 0 : !!fileName

  const select = (id: string) => { setActive(id); setPhase('idle'); setFileName(null); setText('') }

  const analyze = async () => {
    const source = paste ? text : fileText
    setErr(null)
    if (!source.trim()) { setErr("PDF matnini o'qib bo'lmadi — sillabus matnini \"Matnni joylashtirish\" orqali kiriting."); return }
    setPhase('loading')
    try {
      const r = await api.parseSyllabus(source)
      const ids = new Map(r.topics.map((t, i) => [t.name, `n${i + 1}`]))
      setDraft(r.topics.map((t, i) => ({ id: `n${i + 1}`, name: t.name, order: i + 1, prereq: t.prereq.map((p) => ids.get(p)!).filter(Boolean) })))
      setQCount(r.questions.length)
      setPhase('review')
    } catch (e) {
      setErr((e as Error).message)
      setPhase('idle')
    }
  }
  const onFile = async (f: File | undefined) => {
    setFileName(f?.name ?? null)
    setFileText(f && (f.type.startsWith('text') || f.name.endsWith('.txt')) ? await f.text() : '')
  }
  const cancel = () => { setPhase('idle'); setDraft([]) }
  const remove = (id: string) => setDraft((d) => d.filter((t) => t.id !== id).map((t) => ({ ...t, prereq: t.prereq.filter((p) => p !== id) })))
  const rename = (id: string, name: string) => setDraft((d) => d.map((t) => (t.id === id ? { ...t, name } : t)))
  const dropPrereq = (id: string, p: string) => setDraft((d) => d.map((t) => (t.id === id ? { ...t, prereq: t.prereq.filter((x) => x !== p) } : t)))

  const showGraph = subj.id === 'prog' && subj.ready

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Fanlar va sillabus" sub="Sillabusdan mavzular grafi — diagnostika savollari shu asosda tuziladi" />

      <div className="grid grid-cols-[260px_minmax(0,1fr)] items-start gap-5">
        <Card pad={false} title="Fanlar">
          <ul className="p-2">
            {SUBJECTS.map((s) => (
              <li key={s.id}>
                <button
                  onClick={() => select(s.id)}
                  className={cx('flex w-full items-start gap-2.5 rounded-lg px-3 py-2.5 text-left', s.id === active ? 'bg-accent-soft' : 'hover:bg-ground')}
                >
                  <BookOpen size={16} className={cx('mt-0.5 shrink-0', s.id === active ? 'text-accent' : 'text-ink-3')} />
                  <span>
                    <span className={cx('block text-[13.5px] font-medium', s.id === active ? 'text-accent' : 'text-ink')}>{s.name}</span>
                    <span className={cx('block text-[12px]', s.ready ? 'text-ink-3' : 'text-decline')}>{s.note}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Card>

        <div className="flex flex-col gap-5">
          {phase === 'done' ? (
            <Card>
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-full bg-verified-soft text-verified"><CheckCircle2 size={20} /></span>
                <div>
                  <div className="text-[15px] font-semibold text-ink">Mavzular grafi tasdiqlandi</div>
                  <div className="text-[13px] text-ink-3">{draft.length} mavzu · diagnostika savollari tayyor.</div>
                </div>
                <Button variant="secondary" className="ml-auto" onClick={() => setPhase('idle')}>Yana yuklash</Button>
              </div>
            </Card>
          ) : phase === 'loading' ? (
            <Card>
              <div className="flex items-center gap-3 py-6 justify-center text-[14px] text-ink-2" role="status">
                <Loader2 size={18} className="animate-spin text-accent" /> Sillabus tahlil qilinmoqda…
              </div>
            </Card>
          ) : phase === 'review' ? (
            <Card
              pad={false}
              title="Taklif qilingan mavzular"
              action={<span className="tnum text-[12.5px] text-ink-3">{draft.length} mavzu · {qCount} savol taklif qilindi</span>}
            >
              {draft.length === 0 ? (
                <div className="px-5 py-10 text-center text-[13.5px] text-ink-3">Barcha mavzular olib tashlandi.</div>
              ) : (
                <ul>
                  {draft.map((t, i) => (
                    <li key={t.id} className="flex items-center gap-3 border-b border-line-soft px-5 py-2.5 last:border-0 hover:bg-ground/60">
                      <span className="tnum w-5 text-[12px] text-ink-3">{i + 1}</span>
                      <input
                        value={t.name}
                        onChange={(e) => rename(t.id, e.target.value)}
                        aria-label="Mavzu nomi"
                        className="h-8 w-56 rounded-md border border-transparent bg-transparent px-2 text-[13.5px] font-medium text-ink hover:border-line focus:border-accent focus:bg-surface focus:outline-none"
                      />
                      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                        {t.prereq.length === 0 ? <span className="text-[12px] text-ink-3">Old shart yo'q</span> : t.prereq.map((p) => (
                          <span key={p} className="inline-flex items-center gap-1 rounded-full bg-line-soft py-0.5 pl-2 pr-1 text-[12px] text-ink-2">
                            {nameOf(p)}
                            <button onClick={() => dropPrereq(t.id, p)} aria-label="Old shartni olib tashlash" className="rounded-full p-0.5 text-ink-3 hover:bg-line hover:text-ink"><X size={11} /></button>
                          </span>
                        ))}
                      </div>
                      <button onClick={() => remove(t.id)} aria-label="Mavzuni o'chirish" className="rounded-md p-1.5 text-ink-3 hover:bg-gap-soft hover:text-gap"><Trash2 size={15} /></button>
                    </li>
                  ))}
                </ul>
              )}
              <div className="flex items-center justify-end gap-2 border-t border-line-soft px-5 py-3">
                <Button variant="ghost" onClick={cancel}>Bekor qilish</Button>
                <Button disabled={draft.length === 0} onClick={() => setPhase('done')}><CheckCircle2 size={15} /> Tasdiqlash</Button>
              </div>
            </Card>
          ) : (
            <Card
              title="Sillabus yuklash"
              action={
                <button onClick={() => setPaste((p) => !p)} className="text-[12.5px] font-medium text-accent hover:underline underline-offset-2">
                  {paste ? 'Fayl yuklash' : 'Matnni joylashtirish'}
                </button>
              }
            >
              {paste ? (
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  rows={5}
                  placeholder="Sillabus matnini shu yerga joylashtiring…"
                  className="w-full resize-none rounded-lg border border-line bg-surface p-3 text-[13.5px] placeholder:text-ink-3 hover:border-ink-3/40 focus:border-accent focus:outline-none"
                />
              ) : (
                <label className="flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border border-dashed border-line bg-ground/60 px-4 py-7 text-center hover:border-accent/50 hover:bg-accent-soft/50 focus-within:border-accent">
                  <input type="file" accept=".pdf,.txt" className="sr-only" onChange={(e) => void onFile(e.target.files?.[0])} />
                  {fileName ? <FileText size={22} className="text-accent" /> : <Upload size={22} className="text-ink-3" />}
                  <span className="text-[13.5px] font-medium text-ink">{fileName ?? 'PDF yoki matn faylini tashlang'}</span>
                  <span className="text-[12.5px] text-ink-3">{fileName ? "Boshqa fayl tanlash uchun bosing" : 'yoki tanlash uchun bosing'}</span>
                </label>
              )}
              {err && <p role="alert" className="mt-3 rounded-lg bg-gap-soft px-3 py-2 text-[13px] text-gap">{err}</p>}
              <div className="mt-4 flex justify-end">
                <Button disabled={!canAnalyze} onClick={() => void analyze()}><Sparkles size={15} /> AI bilan tahlil qilish</Button>
              </div>
            </Card>
          )}

          <Card title={`Mavzular grafi · ${subj.name}`} action={showGraph ? <span className="tnum text-[12px] text-ink-3">{mockTopics.length} mavzu</span> : undefined}>
            {showGraph ? (
              <TopicGraph list={phase === 'done' ? draft : mockTopics} />
            ) : (
              <div className="py-10 text-center text-[13.5px] text-ink-3">
                {subj.ready ? "Bu fan grafi demo uchun ko'rsatilmagan." : "Sillabus yo'q — yuqoridan yuklang."}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}

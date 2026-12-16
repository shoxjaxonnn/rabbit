import { Check, ChevronRight, Download, GitBranch, Pencil, RefreshCw, Send, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Button, Card, Delta, MasteryPill, cx } from '../components/ui'
import { students, topics } from '../data/mock'
import { useResultData } from '../lib/useResult'

const KIND: Record<'theory' | 'practice', string> = { theory: 'Nazariya', practice: 'Amaliyot' }

function ScoreBar({ label, score, quote }: { label: string; score: number; quote: string }) {
  return (
    <div className="grid grid-cols-[130px_96px_minmax(0,1fr)] items-center gap-3">
      <span className="text-[12.5px] text-ink-2">{label}</span>
      <div className="flex items-center gap-2">
        <div className="flex gap-0.5" role="img" aria-label={`${score} / 4`}>
          {[1, 2, 3, 4].map((i) => (
            <span key={i} data-pop className={cx('h-1.5 w-4 rounded-full', i <= score ? (score >= 3 ? 'bg-verified' : score === 2 ? 'bg-decline' : 'bg-gap') : 'bg-line')} />
          ))}
        </div>
        <span className="tnum text-[12px] text-ink-3">{score}/4</span>
      </div>
      <span className="text-[12.5px] italic text-ink-3">“{quote}”</span>
    </div>
  )
}

export default function Result() {
  const { id } = useParams()
  const { sampleResult, sampleInterview, grid, live } = useResultData('s2', id)
  const student = students.find((s) => s.id === sampleResult.studentId) ?? students[1]
  const [sent, setSent] = useState(false)
  const diff = sampleResult.verified - sampleResult.hemis

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start gap-4">
        <div>
          <nav className="flex items-center gap-1 text-[12.5px] text-ink-3" aria-label="Breadcrumb">
            <Link to="/staff/diagnostics" className="hover:text-ink">Diagnostika</Link>
            <ChevronRight size={13} />
            <span className="text-ink-2">Natija</span>
          </nav>
          <h1 className="mt-1.5 text-[28px] font-bold tracking-tight text-ink">{student.name}</h1>
          <p className="mt-1 flex items-center gap-2 text-[13.5px] text-ink-3">
            {sampleResult.subject} · {sampleResult.date}
            <span className="inline-flex items-center gap-1 rounded-full bg-verified-soft px-2 py-0.5 text-[12px] font-medium text-verified"><ShieldCheck size={12} /> Rasmiy diagnostika</span>
            {!live && <span className="inline-flex rounded-full bg-line-soft px-2 py-0.5 text-[12px] font-medium text-ink-3">Namuna natija</span>}
          </p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="secondary" disabled title="Prototipda mavjud emas"><Download size={14} /> PDF yuklab olish</Button>
          <Button variant="secondary"><RefreshCw size={14} /> Qayta diagnostika</Button>
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1.6fr)_1fr_1fr] gap-4">
        <div className="flex items-center gap-6 rounded-2xl border border-line bg-surface p-5">
          <div>
            <div className="text-[13px] text-ink-3">HEMIS bahosi</div>
            <div className="tnum mt-1 text-[28px] font-semibold tracking-tight text-ink-2">{sampleResult.hemis}</div>
          </div>
          <ChevronRight size={20} className="text-ink-3" />
          <div>
            <div className="text-[13px] text-ink-3">Tasdiqlangan o'zlashtirish</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="tnum text-[28px] font-semibold tracking-tight text-verified">{sampleResult.verified}</span>
              <span className="text-[13px]"><Delta value={diff} /></span>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <div className="text-[13px] text-ink-3">Nazariya</div>
          <div className="tnum mt-1 text-[28px] font-semibold tracking-tight text-ink">{sampleResult.theory}</div>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <div className="text-[13px] text-ink-3">Amaliyot</div>
          <div className="tnum mt-1 text-[28px] font-semibold tracking-tight text-ink">{sampleResult.practice}</div>
        </div>
      </div>

      <Card title="Nega HEMIS bahosidan farq qiladi">
        <p className="max-w-4xl text-[13.5px] leading-relaxed text-ink-2">{sampleResult.explanation}</p>
      </Card>

      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] items-start gap-5">
        <Card title="Mavzular bo'yicha" pad={false}>
          <ul>
            {topics.map((t) => {
              const root = t.name === sampleResult.rootGap.topic
              return (
                <li key={t.id} className="border-b border-line-soft px-5 py-3 last:border-0">
                  <div className="flex items-center gap-3">
                    <span className="tnum w-4 text-[12px] text-ink-3">{t.order}</span>
                    <span className="text-[13.5px] text-ink">{t.name}</span>
                    <span className="ml-auto"><MasteryPill m={grid[t.id] ?? 'untested'} /></span>
                  </div>
                  {root && (
                    <p className="ml-7 mt-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-gap">
                      <GitBranch size={13} /> Ildiz bo'shliq: {sampleResult.rootGap.topic} → {sampleResult.rootGap.blocks} shunga tayanadi
                    </p>
                  )}
                </li>
              )
            })}
          </ul>
        </Card>

        <Card title="Intervyu dalillari" action={<span className="text-[12px] text-ink-3">{sampleInterview.length} savol</span>}>
          {sampleInterview.length === 0 ? (
            <p className="py-6 text-center text-ink-3">Intervyu yozuvlari yo'q.</p>
          ) : (
            <div className="flex flex-col divide-y divide-line-soft">
              {sampleInterview.map((q, i) => (
                <article key={i} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[13.5px] font-semibold text-ink">{q.topic}</span>
                    <span className="rounded-full bg-line-soft px-2 py-0.5 text-[12px] font-medium text-ink-2">{KIND[q.kind]}</span>
                    <span className="ml-auto"><MasteryPill m={q.verdict} /></span>
                  </div>
                  <p className="text-[13.5px] font-medium text-ink">{q.question}</p>
                  {q.audioId && (
                    <audio controls preload="none" src={`/api/audio/${q.audioId}`} className="h-9 w-full" aria-label={`${q.topic} — talaba ovozi`} />
                  )}
                  <p className="rounded-lg bg-ground px-3 py-2.5 text-[13px] leading-relaxed text-ink-2">
                    <span className="mr-1.5 text-[11.5px] font-semibold uppercase tracking-wide text-ink-3">{q.audioId ? 'Transkript' : 'Yozma javob'}</span>
                    {q.transcript}
                  </p>
                  {q.feedback && <p className="text-[12.5px] leading-relaxed text-ink-3">AI izohi: {q.feedback}</p>}
                  <div className="flex flex-col gap-2">
                    {q.scores.map((s) => <ScoreBar key={s.label} {...s} />)}
                  </div>
                  {q.note && <p className="rounded-lg bg-accent-soft px-3 py-2 text-[12.5px] leading-relaxed text-accent">{q.note}</p>}
                </article>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card
        title="Individual reja"
        action={
          sent ? (
            <span className="inline-flex h-9 items-center gap-1.5 text-[13px] font-medium text-verified"><Check size={15} /> Talabaga yuborildi</span>
          ) : (
            <>
              <Button variant="secondary"><Pencil size={14} /> Tahrirlash</Button>
              <Button onClick={() => setSent(true)}><Send size={14} /> Talabaga yuborish</Button>
            </>
          )
        }
      >
        <ol className="flex flex-col gap-3">
          {sampleResult.plan.map((p, i) => (
            <li key={`${i}-${p.topic}`} className="flex gap-3 rounded-lg border border-line-soft px-4 py-3">
              <span className="tnum flex size-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[12px] font-semibold text-accent">{i + 1}</span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[13.5px] font-semibold text-ink">{p.topic}</span>
                  <span className="tnum text-[12px] text-ink-3">{p.weeks} hafta</span>
                </div>
                <p className="mt-0.5 text-[12.5px] text-ink-3">{p.why}</p>
                <p className="mt-1 text-[13px] text-ink-2">{p.how}</p>
              </div>
            </li>
          ))}
        </ol>
      </Card>
    </div>
  )
}

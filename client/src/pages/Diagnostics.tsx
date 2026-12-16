import { BellRing, Check, ClipboardList } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Mic } from 'lucide-react'
import { api, type StoredResult } from '../lib/api'
import { useNavigate } from 'react-router-dom'
import { Button, Card, Kpi, PageHeader, cx } from '../components/ui'
import { students } from '../data/mock'

type Status = 'assigned' | 'in_progress' | 'done'
interface Row { id: string; name: string; subject: string; by: string; date: string; status: Status }

const STATUS: Record<Status, { label: string; cls: string }> = {
  assigned: { label: 'Tayinlangan', cls: 'bg-accent-soft text-accent' },
  in_progress: { label: 'Jarayonda', cls: 'bg-decline-soft text-decline' },
  done: { label: 'Yakunlangan', cls: 'bg-verified-soft text-verified' },
}

const DATES: Record<string, string> = { s2: '14-dekabr', s3: '15-dekabr', s6: '16-dekabr', s8: '10-dekabr' }

const fromStudents: Row[] = students
  .filter((s) => s.diagnostic)
  .map((s) => ({
    id: s.id, name: s.name, subject: 'Dasturlash asoslari', by: 'R. Hamidov',
    date: DATES[s.id] ?? '12-dekabr', status: s.diagnostic as Status,
  }))

const extra: Row[] = [
  { id: 'x1', name: 'Yusupov Azizbek', subject: 'Diskret tuzilmalar', by: 'D. Ergasheva', date: '9-dekabr', status: 'done' },
  { id: 'x2', name: 'Hasanova Zilola', subject: 'Elektronika va sxemotexnika', by: 'A. Mirzayev', date: '8-dekabr', status: 'done' },
  { id: 'x3', name: "Ismoilov Doniyor", subject: 'Dasturlash asoslari', by: 'R. Hamidov', date: '5-dekabr', status: 'done' },
  { id: 'x4', name: 'Rustamova Sevara', subject: "Ma'lumotlar bazasini boshqarish tizimlari", by: 'S. Toshpulatov', date: '4-dekabr', status: 'done' },
  { id: 'x5', name: 'Boboyev Shahzod', subject: 'Elektronika va sxemotexnika', by: 'A. Mirzayev', date: '3-dekabr', status: 'done' },
]

const all: Row[] = [...fromStudents, ...extra]

const MONTHS = ['yan', 'fev', 'mar', 'apr', 'may', 'iyun', 'iyul', 'avg', 'sen', 'okt', 'noy', 'dek']
const fmtWhen = (iso: string) => { const d = new Date(iso); return `${d.getDate()}-${MONTHS[d.getMonth()]}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }

export default function Diagnostics() {
  const nav = useNavigate()
  const [sent, setSent] = useState<Record<string, boolean>>({})
  const [real, setReal] = useState<StoredResult[] | null>(null)
  useEffect(() => { api.list().then(setReal).catch(() => setReal([])) }, [])

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Diagnostikalar" sub="Rasmiy AI-intervyular holati · 2026 kuzgi semestr" />

      <div className="grid grid-cols-4 gap-4">
        <Kpi label="Tayinlangan" value={3} />
        <Kpi label="Jarayonda" value={1} />
        <Kpi label="Yakunlangan" value={12} />
        <Kpi label="O'rtacha davomiyligi" value={<>9 <span className="text-[16px] font-medium text-ink-3">daq</span></>} />
      </div>

      <Card
        pad={false}
        title="AI intervyu natijalari (bazadan)"
        action={<span className="text-[12px] text-ink-3">{real === null ? 'Yuklanmoqda…' : `${real.length} ta natija`}</span>}
      >
        {real && real.length === 0 ? (
          <p className="px-5 py-6 text-[13.5px] text-ink-3">Hali birorta talaba intervyudan o'tmagan.</p>
        ) : (
          <table className="w-full text-[13.5px]">
            <thead>
              <tr className="border-b border-line-soft bg-ground/70 text-left text-[12.5px] text-ink-2">
                <th className="py-2.5 pl-5 font-semibold">Talaba</th>
                <th className="py-2.5 font-semibold">Turi</th>
                <th className="py-2.5 font-semibold">Sana</th>
                <th className="py-2.5 font-semibold">HEMIS</th>
                <th className="py-2.5 font-semibold">Tasdiqlangan</th>
                <th className="py-2.5 font-semibold">Javoblar</th>
                <th className="py-2.5 pr-5" />
              </tr>
            </thead>
            <tbody>
              {(real ?? []).map((r) => {
                const st = students.find((x) => x.id === r.studentId)
                const voiced = r.history.filter((h) => h.audioId).length
                return (
                  <tr key={r.id} className="border-b border-line-soft last:border-0">
                    <td className="py-3 pl-5 font-medium text-ink">{st?.name ?? r.studentId}</td>
                    <td className="py-3 text-ink-2">{r.kind === 'official' ? 'Rasmiy' : 'Mashq'}</td>
                    <td className="tnum py-3 text-ink-2">{fmtWhen(r.createdAt)}</td>
                    <td className="tnum py-3 text-ink-2">{r.result.hemis ?? '—'}</td>
                    <td className="tnum py-3 font-semibold text-verified">{r.result.verified}</td>
                    <td className="py-3 text-ink-2">
                      {r.history.length} ta{voiced > 0 && <span className="ml-2 inline-flex items-center gap-1 text-[12px] text-accent"><Mic size={12} /> {voiced} ovozli</span>}
                    </td>
                    <td className="py-3 pr-5 text-right">
                      <Button size="sm" variant="secondary" onClick={() => nav(`/staff/results/${r.id}`)}><ClipboardList size={14} /> Natija</Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </Card>

      <Card pad={false} title="Barcha diagnostikalar" action={<span className="text-[12px] text-ink-3">{all.length} ta yozuv</span>}>
        <table className="w-full text-[13.5px]">
          <thead>
            <tr className="border-b border-line-soft text-left bg-ground/70 text-[12.5px] text-ink-2">
              <th className="py-2.5 pl-5 font-semibold">Talaba</th>
              <th className="py-2.5 font-semibold">Fan</th>
              <th className="py-2.5 font-semibold">Turi</th>
              <th className="py-2.5 font-semibold">Tayinlagan</th>
              <th className="py-2.5 font-semibold">Sana</th>
              <th className="py-2.5 font-semibold">Holat</th>
              <th className="py-2.5 pr-5" />
            </tr>
          </thead>
          <tbody>
            {all.map((r) => (
              <tr key={r.id} className="border-b border-line-soft last:border-0 hover:bg-ground/70">
                <td className="py-3 pl-5 font-medium text-ink">{r.name}</td>
                <td className="py-3 text-ink-2">{r.subject}</td>
                <td className="py-3 text-ink-2">Rasmiy</td>
                <td className="py-3 text-ink-2">{r.by}</td>
                <td className="tnum py-3 text-ink-2">{r.date}</td>
                <td className="py-3">
                  <span className={cx('inline-flex rounded-full px-2 py-0.5 text-[12px] font-medium', STATUS[r.status].cls)}>{STATUS[r.status].label}</span>
                </td>
                <td className="py-3 pr-5 text-right">
                  {r.status === 'done' && (
                    <Button size="sm" variant="secondary" onClick={() => nav('/staff/results/r1')}><ClipboardList size={14} /> Natija</Button>
                  )}
                  {r.status === 'assigned' && (sent[r.id] ? (
                    <span className="inline-flex h-7 items-center gap-1 px-2 text-[12.5px] font-medium text-verified"><Check size={14} /> Yuborildi</span>
                  ) : (
                    <Button size="sm" variant="secondary" onClick={() => setSent((x) => ({ ...x, [r.id]: true }))}><BellRing size={14} /> Eslatma yuborish</Button>
                  ))}
                  {r.status === 'in_progress' && <span className="text-[12.5px] text-ink-3">Talaba yechmoqda…</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}

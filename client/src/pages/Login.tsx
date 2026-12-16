import { ArrowRight, GraduationCap, Landmark, Presentation, type LucideIcon } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Logo } from '../components/StaffLayout'
import { Button } from '../components/ui'

const DEMOS: { role: string; desc: string; to: string; icon: LucideIcon }[] = [
  { role: 'Dekanat', desc: "Tafovutlar, talabalar va o'qituvchilar tahlili", to: '/staff', icon: Landmark },
  { role: "O'qituvchi", desc: 'Fanlar, sillabus va diagnostikalar', to: '/teacher', icon: Presentation },
  { role: 'Talaba', desc: "Diagnostika intervyusi va shaxsiy o'quv reja", to: '/me', icon: GraduationCap },
]

const inputCls = 'h-10 w-full rounded-lg border border-line bg-surface px-3 text-[14px] placeholder:text-ink-3 hover:border-ink-3/40 focus:border-accent focus:outline-none'

export default function Login() {
  const nav = useNavigate()
  const [loading, setLoading] = useState(false)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    window.setTimeout(() => nav('/staff'), 500)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ground px-4 py-10">
      <div className="w-full max-w-[440px]">
        <div className="mb-6 flex justify-center"><Logo /></div>
        <div className="rounded-2xl border border-line bg-surface p-7 shadow-[0_1px_2px_rgba(16,24,40,.05)]">
          <h1 className="text-[22px] font-semibold tracking-tight text-ink">Tizimga kirish</h1>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-3">Ta'limdagi yashirin bilim tafovutini aniqlash va tasdiqlash</p>

          <form onSubmit={submit} className="mt-6 flex flex-col gap-3.5">
            <label className="flex flex-col gap-1.5 text-[13px] font-medium text-ink-2">
              Login
              <input className={inputCls} placeholder="login@univer.uz" autoComplete="username" />
            </label>
            <label className="flex flex-col gap-1.5 text-[13px] font-medium text-ink-2">
              Parol
              <input type="password" className={inputCls} placeholder="••••••••" autoComplete="current-password" />
            </label>
            <Button type="submit" size="lg" disabled={loading} className="mt-1 w-full">
              {loading ? 'Kirilmoqda…' : 'Kirish'}
            </Button>
          </form>

          <div className="my-6 flex items-center gap-3 text-[12.5px] text-ink-3">
            <span className="h-px flex-1 bg-line" />
            yoki demo sifatida kiring
            <span className="h-px flex-1 bg-line" />
          </div>

          <div className="flex flex-col gap-2.5">
            {DEMOS.map(({ role, desc, to, icon: Icon }) => (
              <button
                key={role}
                onClick={() => nav(to)}
                className="group flex items-center gap-3.5 rounded-xl border border-line bg-surface px-4 py-3 text-left transition-colors hover:border-accent/40 hover:bg-accent-soft"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent"><Icon size={20} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[14.5px] font-semibold text-ink">{role}</span>
                  <span className="block truncate text-[12.5px] text-ink-3">{desc}</span>
                </span>
                <ArrowRight size={16} className="shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
              </button>
            ))}
          </div>
        </div>
        <p className="mt-5 text-center text-[12.5px] text-ink-3">Barcha ma'lumotlar sintetik (demo)</p>
      </div>
    </div>
  )
}

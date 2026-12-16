import { Bell, BookOpen, Building2, GraduationCap } from 'lucide-react'
import { syncLive } from '../lib/live'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { cx } from './ui'
import { useReveal } from '../lib/anim'

const ROLES = [
  { key: 'dean', to: '/staff', label: 'Dekanat', icon: Building2 },
  { key: 'teacher', to: '/teacher', label: "O'qituvchi", icon: BookOpen },
  { key: 'student', to: '/me', label: 'Talaba', icon: GraduationCap },
] as const

const DEAN_TABS = [
  { to: '/staff', label: 'Bosh panel', end: true },
  { to: '/staff/students', label: 'Talabalar' },
  { to: '/staff/heatmap', label: 'Guruh xaritasi' },
  { to: '/staff/teachers', label: "O'qituvchilar uslubi" },
  { to: '/staff/subjects', label: 'Fanlar va sillabus' },
  { to: '/staff/diagnostics', label: 'Diagnostikalar' },
]

export function Logo({ withOrg = false }: { withOrg?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden>
        <rect width="34" height="34" rx="9" fill="#2563EB" />
        <path d="M10 17.5 14.6 22 24 12" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="text-[21px] font-bold tracking-tight text-ink">Tasdiq</span>
      {withOrg && (
        <span className="hidden border-l border-line pl-3 text-[12px] font-medium leading-tight text-ink-2 md:block">
          Qo'qon universiteti<br />Andijon filiali
        </span>
      )}
    </div>
  )
}

function RoleSwitch() {
  const { pathname } = useLocation()
  const nav = useNavigate()
  const active = pathname.startsWith('/teacher') ? 'teacher' : pathname.startsWith('/me') ? 'student' : 'dean'
  const wrap = useRef<HTMLDivElement>(null)
  const pill = useRef<HTMLSpanElement>(null)
  const [ready, setReady] = useState(false)

  // Slide the active pill under the selected role.
  useLayoutEffect(() => {
    const btn = wrap.current?.querySelector<HTMLElement>(`[data-role="${active}"]`)
    if (!btn || !pill.current) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    gsap.to(pill.current, { x: btn.offsetLeft, width: btn.offsetWidth, duration: ready && !reduce ? 0.45 : 0, ease: 'power3.out' })
    setReady(true)
  }, [active, ready])

  return (
    <div ref={wrap} className="relative flex rounded-full bg-line-soft p-1" role="tablist" aria-label="Rol">
      <span ref={pill} className="absolute inset-y-1 left-0 rounded-full bg-accent shadow-[0_2px_8px_rgba(37,99,235,.35)]" aria-hidden />
      {ROLES.map(({ key, to, label, icon: Icon }) => (
        <button
          key={key}
          data-role={key}
          role="tab"
          aria-selected={active === key}
          onClick={() => nav(to)}
          className={cx('relative z-10 flex h-9 items-center gap-2 rounded-full px-4 text-[13.5px] font-semibold transition-colors duration-300', active === key ? 'text-white' : 'text-ink-2 hover:text-ink')}
        >
          <Icon size={16} strokeWidth={2} /> {label}
        </button>
      ))}
    </div>
  )
}

export default function StaffLayout() {
  const { pathname } = useLocation()
  const isDean = pathname.startsWith('/staff')
  const nav = useNavigate()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  // refresh for the next page view (page components read the shared student objects on mount)
  useEffect(() => { void syncLive() }, [pathname])
  const mainRef = useRef<HTMLElement>(null)
  useReveal(mainRef, [pathname])
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur-md">
        <div className="mx-auto grid h-16 max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-6 lg:px-10">
          <button onClick={() => nav('/')} className="justify-self-start rounded-lg" aria-label="Kirish sahifasi"><Logo withOrg /></button>
          <RoleSwitch />
          <div className="flex items-center gap-2 justify-self-end">
            <button aria-label="Bildirishnomalar, 2 ta yangi" className="relative grid size-10 place-items-center rounded-full text-ink-2 hover:bg-line-soft hover:text-ink">
              <Bell size={19} />
              <span className="absolute right-2 top-2 size-2 rounded-full bg-gap ring-2 ring-surface" />
            </button>
            <div className="grid size-10 place-items-center rounded-full bg-accent-soft text-[13px] font-bold text-accent" title={isDean ? 'M. Yusupova · Dekanat' : 'R. Hamidov · O\'qituvchi'}>
              {isDean ? 'MY' : 'RH'}
            </div>
          </div>
        </div>
        {isDean && (
          <nav className="mx-auto flex max-w-[1440px] gap-1 overflow-x-auto px-6 lg:px-10" aria-label="Dekanat bo'limlari">
            {DEAN_TABS.map((t) => (
              <NavLink
                key={t.to}
                to={t.to}
                end={t.end}
                className={({ isActive }) =>
                  cx('relative whitespace-nowrap px-3 py-2.5 text-[13.5px] font-medium transition-colors', isActive ? 'text-ink after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:rounded-full after:bg-accent' : 'text-ink-3 hover:text-ink')
                }
              >
                {t.label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>
      <main ref={mainRef} className="mx-auto max-w-[1440px] px-6 pb-16 pt-8 lg:px-10">
        <Outlet />
      </main>
    </div>
  )
}

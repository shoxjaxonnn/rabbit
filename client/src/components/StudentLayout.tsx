import { Award, Home, ListChecks, Map } from 'lucide-react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { cx } from './ui'

const TABS = [
  { to: '/me', label: 'Asosiy', icon: Home, end: true },
  { to: '/me/map', label: 'Bilim xaritasi', icon: Map },
  { to: '/me/plan', label: 'Reja', icon: ListChecks },
  { to: '/me/result', label: 'Natija', icon: Award },
]

// Mobile-first shell for the student side: a phone-width column with a bottom tab bar.
export default function StudentLayout() {
  const { pathname } = useLocation()
  const focusMode = pathname.startsWith('/me/interview')
  return (
    <div className="min-h-screen bg-ground sm:py-6">
      <div className="relative mx-auto flex min-h-screen w-full max-w-[420px] flex-col bg-surface sm:min-h-[calc(100vh-48px)] sm:rounded-2xl sm:border sm:border-line">
        <div className="flex-1">
          <Outlet />
        </div>
        {!focusMode && (
          <nav className="sticky bottom-0 z-40 grid grid-cols-4 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:rounded-b-2xl">
            {TABS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cx('flex h-16 flex-col items-center justify-center gap-1 text-[11.5px] font-medium transition-colors', isActive ? 'text-accent' : 'text-ink-3 hover:text-ink')
                }
              >
                <Icon size={20} strokeWidth={1.9} aria-hidden />
                {label}
              </NavLink>
            ))}
          </nav>
        )}
      </div>
    </div>
  )
}

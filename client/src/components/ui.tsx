import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { GAP_LABEL, MASTERY_LABEL, STYLE_LABEL, type GapType, type Mastery, type TeacherStyle } from '../data/mock'

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ')
}

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
const VARIANT: Record<Variant, string> = {
  primary: 'bg-accent text-white hover:bg-accent-hover disabled:bg-accent/50',
  secondary: 'bg-surface text-ink border border-line hover:bg-ground disabled:text-ink-3',
  ghost: 'text-ink-2 hover:bg-line-soft hover:text-ink',
  danger: 'bg-gap text-white hover:bg-red-700',
}

export function Button({
  variant = 'primary', size = 'md', className, children, ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: 'sm' | 'md' | 'lg' }) {
  const sz = size === 'sm' ? 'h-7 px-2.5 text-[12.5px]' : size === 'lg' ? 'h-11 px-5 text-[15px]' : 'h-9 px-3.5 text-[13.5px]'
  return (
    <button
      className={cx('inline-flex items-center justify-center gap-1.5 rounded-lg font-semibold whitespace-nowrap transition-colors duration-150', sz, VARIANT[variant], className)}
      {...rest}
    >
      {children}
    </button>
  )
}

export function Card({ title, action, children, className, pad = true }: {
  title?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; pad?: boolean
}) {
  return (
    <section className={cx('rounded-2xl border border-line bg-surface', className)}>
      {title && (
        <header className="flex items-center gap-3 border-b border-line-soft px-6 py-4">
          <h2 className="text-[17px] font-bold tracking-tight text-ink">{title}</h2>
          {action && <div className="ml-auto flex items-center gap-2">{action}</div>}
        </header>
      )}
      <div className={pad ? 'p-6' : ''}>{children}</div>
    </section>
  )
}

const GAP_STYLE: Record<GapType, string> = {
  inflated: 'bg-gap-soft text-gap',
  hidden: 'bg-hidden-soft text-hidden',
  declining: 'bg-decline-soft text-decline',
  stable: 'bg-line-soft text-ink-2',
}

export function GapPill({ gap }: { gap: GapType }) {
  return (
    <span className={cx('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-[12px] font-medium', GAP_STYLE[gap])}>
      <span className="size-1.5 rounded-full bg-current" />
      {GAP_LABEL[gap]}
    </span>
  )
}

const MASTERY_STYLE: Record<Mastery, string> = {
  mastered: 'bg-verified',
  partial: 'bg-decline',
  gap: 'bg-gap',
  untested: 'bg-line',
}
const MASTERY_TEXT: Record<Mastery, string> = {
  mastered: 'text-verified bg-verified-soft',
  partial: 'text-decline bg-decline-soft',
  gap: 'text-gap bg-gap-soft',
  untested: 'text-ink-3 bg-line-soft',
}

export function MasteryDot({ m, className }: { m: Mastery; className?: string }) {
  return <span title={MASTERY_LABEL[m]} className={cx('inline-block size-2.5 rounded-full', MASTERY_STYLE[m], className)} />
}

export function MasteryPill({ m }: { m: Mastery }) {
  return (
    <span className={cx('inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[12px] font-medium', MASTERY_TEXT[m])}>
      <span className={cx('size-1.5 rounded-full', MASTERY_STYLE[m])} />
      {MASTERY_LABEL[m]}
    </span>
  )
}

const STYLE_PILL: Record<TeacherStyle, string> = {
  strict: 'bg-accent-soft text-accent',
  balanced: 'bg-line-soft text-ink-2',
  lenient: 'bg-decline-soft text-decline',
}

export function StylePill({ s }: { s: TeacherStyle | null }) {
  if (!s) return <span className="inline-flex rounded-full bg-line-soft px-2 py-0.5 text-[12px] font-medium text-ink-3">Aniqlanmagan</span>
  return <span className={cx('inline-flex rounded-full px-2 py-0.5 text-[12px] font-medium', STYLE_PILL[s])}>{STYLE_LABEL[s]}</span>
}

export function Delta({ value }: { value: number }) {
  const cls = value < 0 ? 'text-gap' : value > 0 ? 'text-hidden' : 'text-ink-3'
  return <span className={cx('tnum font-semibold', cls)}>{value > 0 ? '+' : value < 0 ? '−' : ''}{Math.abs(value)}</span>
}

export function Kpi({ label, value, note, tone }: { label: string; value: ReactNode; note?: ReactNode; tone?: 'alert' }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5 transition-shadow hover:shadow-[0_8px_24px_rgba(16,24,40,.06)]">
      <div className="text-[14px] font-semibold text-ink-2">{label}</div>
      <div className="mt-1 flex items-baseline gap-2">
        <span data-count={typeof value === 'number' ? value : undefined} className="tnum text-[32px] font-bold tracking-tight text-ink">{value}</span>
        {note && <span className={cx('text-[12.5px] font-medium', tone === 'alert' ? 'text-gap' : 'text-ink-3')}>{note}</span>}
      </div>
    </div>
  )
}

export function PageHeader({ title, sub, actions }: { title: ReactNode; sub?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex items-end gap-4">
      <div>
        <h1 className="text-[30px] font-bold tracking-tight text-ink">{title}</h1>
        {sub && <p className="mt-1 text-[14px] text-ink-3">{sub}</p>}
      </div>
      {actions && <div className="ml-auto flex items-center gap-2">{actions}</div>}
    </div>
  )
}

export function Select({ label, value }: { label: string; value: string }) {
  return (
    <button className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 text-[13.5px] text-ink-3 hover:bg-ground">
      {label}: <span className="font-semibold text-ink">{value}</span>
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden><path d="M3 4.5 6 7.5 9 4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </button>
  )
}

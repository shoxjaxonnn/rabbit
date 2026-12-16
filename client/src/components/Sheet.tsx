import { X } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'

// Mobile bottom sheet. Closes on backdrop tap and Escape.
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true">
      <button aria-label="Yopish" onClick={onClose} className="absolute inset-0 bg-ink/40 motion-safe:animate-[fade-in_.15s_ease-out]" />
      <div className="relative max-h-[85vh] w-full max-w-[420px] overflow-y-auto rounded-t-2xl bg-surface px-4 pb-7 pt-2.5 motion-safe:animate-[sheet-up_.22s_cubic-bezier(.2,.8,.2,1)]">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line" />
        <div className="mb-4 flex items-start gap-3">
          <h2 className="flex-1 text-[18px] font-semibold tracking-tight text-ink">{title}</h2>
          <button onClick={onClose} aria-label="Yopish" className="-mr-1.5 -mt-1 grid size-10 place-items-center rounded-lg text-ink-3 hover:bg-line-soft hover:text-ink">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Toast({ text }: { text: string | null }) {
  if (!text) return null
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4">
      <div className="rounded-full bg-ink px-4 py-2.5 text-[13.5px] font-medium text-white shadow-lg motion-safe:animate-[sheet-up_.2s_ease-out]">{text}</div>
    </div>
  )
}

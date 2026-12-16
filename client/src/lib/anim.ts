import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import type { RefObject } from 'react'

gsap.registerPlugin(useGSAP)

/**
 * Entrance choreography for a page or section, driven by data attributes:
 *  - [data-reveal]       fades up, staggered in DOM order
 *  - [data-count="123"]  counts up from 0 (integers, formatted with spaces)
 *  - [data-bar]          grows from the left (scaleX)
 *  - [data-draw]         SVG path stroke draws in
 *  - [data-fill]         SVG area fades in after the stroke
 * Reduced-motion users get the final state immediately.
 */
export function useReveal(scope: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const q = gsap.utils.selector(scope)
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

        // Explicit [data-reveal] targets win; otherwise reveal the page's top-level blocks.
        const explicit = q('[data-reveal]')
        const page = scope.current?.firstElementChild
        const blocks = explicit.length ? explicit : page ? Array.from(page.children) : []
        tl.from(blocks, { y: 14, autoAlpha: 0, duration: 0.55, stagger: 0.06, clearProps: 'transform' })
        const rows = q('tbody tr:not([data-reveal])').slice(0, 24)
        if (rows.length) tl.from(rows, { autoAlpha: 0, x: -6, duration: 0.35, stagger: 0.025, clearProps: 'transform' }, 0.2)

        q('[data-count]').forEach((el: Element) => {
          const end = Number((el as HTMLElement).dataset.count)
          const obj = { v: 0 }
          tl.to(obj, {
            v: end,
            duration: 1.1,
            ease: 'power2.out',
            onUpdate: () => { el.textContent = Math.round(obj.v).toLocaleString('uz-UZ').replace(/ /g, ' ') },
          }, 0.1)
        })

        const pops = q('[data-pop]')
        if (pops.length) tl.from(pops, { scale: 0.4, autoAlpha: 0, duration: 0.4, stagger: { each: 0.006, grid: 'auto', from: 'start' }, ease: 'back.out(2)' }, 0.3)

        tl.from(q('[data-bar]'), { scaleX: 0, transformOrigin: 'left center', duration: 0.8, stagger: 0.02, ease: 'power2.out' }, 0.25)

        q('[data-draw]').forEach((p: Element) => {
          const path = p as SVGPathElement
          const len = path.getTotalLength()
          tl.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' }, 0.15)
        })
        tl.from(q('[data-fill]'), { autoAlpha: 0, duration: 0.6 }, 0.9)
      })
      return () => mm.revert()
    },
    { scope, dependencies: deps },
  )
}

/** Small press/hover spring for elements created after mount. */
export function pop(el: Element | null) {
  if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  gsap.fromTo(el, { scale: 0.96 }, { scale: 1, duration: 0.35, ease: 'back.out(3)' })
}

import { useEffect, type RefObject } from 'react'

/**
 * Geser kontainer horizontal dengan animasi sendiri (requestAnimationFrame).
 * `scrollBy({ behavior: 'smooth' })` dimatikan browser bila "efek animasi" OS dimatikan,
 * sehingga slider langsung melompat. Ini tetap halus di semua pengaturan.
 *
 * Bergeser sebanyak kartu yang terlihat penuh, lalu berhenti tepat di tepi kartu.
 */
export function slideBy(el: HTMLElement | null, dir: number, duration = 600) {
  if (!el) return
  const first = el.firstElementChild as HTMLElement | null
  const gap = parseFloat(getComputedStyle(el).columnGap || '0') || 0
  const step = first ? first.offsetWidth + gap : el.clientWidth * 0.8
  const perView = Math.max(1, Math.floor((el.clientWidth + gap) / step))
  const max = el.scrollWidth - el.clientWidth
  const start = el.scrollLeft
  // target selalu di tepi kartu
  const target = Math.max(0, Math.min(max, Math.round((start + dir * perView * step) / step) * step))
  if (target === start) return

  // Matikan scroll-snap selama animasi supaya tidak "menarik" posisi di tengah jalan
  const prevSnap = el.style.scrollSnapType
  el.style.scrollSnapType = 'none'
  const t0 = performance.now()
  const ease = (x: number) => 1 - Math.pow(1 - x, 3) // easeOutCubic
  const frame = (now: number) => {
    const p = Math.min(1, (now - t0) / duration)
    el.scrollLeft = start + (target - start) * ease(p)
    if (p < 1) requestAnimationFrame(frame)
    else el.style.scrollSnapType = prevSnap
  }
  requestAnimationFrame(frame)
}

/**
 * Tandai anak-anak kontainer yang terlihat penuh (data-inview="true"/"false"),
 * untuk efek kartu membesar/terang saat masuk dan mengecil/redup di tepi.
 */
export function useInViewMarks(ref: RefObject<HTMLElement>, deps: unknown[] = []) {
  useEffect(() => {
    const root = ref.current
    if (!root || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) (e.target as HTMLElement).dataset.inview = String(e.intersectionRatio > 0.85)
      },
      { root, threshold: [0, 0.5, 0.85, 1] },
    )
    Array.from(root.children).forEach((c) => io.observe(c))
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

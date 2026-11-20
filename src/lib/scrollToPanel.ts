/**
 * Bring a panel into view just below the fixed nav and give it keyboard focus.
 * The site's smooth scroll (Lenis) owns scrolling, so `focus()` alone leaves the panel under the nav: go through Lenis
 * when it exists (same pattern as MotionProvider), otherwise fall back to the native scroll.
 */
export function scrollToPanel(el: HTMLElement | null, gap = 24) {
  if (!el || typeof window === 'undefined') return
  const nav = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 72
  const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - nav - 16 - gap)
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (window.__lenis) window.__lenis.scrollTo(top, calm ? { immediate: true, force: true } : { duration: 0.7, force: true })
  else window.scrollTo({ top, behavior: calm ? 'auto' : 'smooth' })
  el.focus({ preventScroll: true })
}

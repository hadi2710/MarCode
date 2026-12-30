import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'
import type Lenis from 'lenis'
import { prefersReducedMotion } from '../lib/motion'

/** GSAP + Lenis live in their own chunk, fetched after the first render. */
const loadEngine = () => import('../lib/scroll-motion')

const HEADER_OFFSET = -90
/**
 * Site-wide motion:
 * - Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger stays in sync with it
 * - smooth in-page "#hash" links (and "/#hash" links from other routes)
 * - one entrance for all content: blocks fade in and rise once as they reach the viewport,
 *   items arriving together enter in a short stagger; nothing visible on load is ever hidden
 * - "Follow one enquiry": a live chat, CRM card and calendar play out with the scroll (pinned)
 * - the channel strip slides sideways with the scroll
 * With prefers-reduced-motion, none of the GSAP motion runs.
 */
export function usePageMotion() {
  const { pathname, hash } = useLocation()
  const navigate = useNavigate()
  const lenisRef = useRef<Lenis | null>(null)

  // Smooth scrolling (one clock for Lenis and GSAP), started once the motion chunk arrives
  useEffect(() => {
    if (prefersReducedMotion()) return
    let stop: (() => void) | undefined
    let cancelled = false
    loadEngine().then(({ startSmoothScroll }) => {
      if (cancelled) return
      const smooth = startSmoothScroll()
      lenisRef.current = smooth.lenis
      stop = smooth.stop
    })
    return () => {
      cancelled = true
      stop?.()
      lenisRef.current = null
    }
  }, [])

  // In-page anchor links
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element).closest?.('a[href]') as HTMLAnchorElement | null
      if (!a || a.target === '_blank') return
      const url = new URL(a.href)
      if (url.origin !== location.origin || !url.hash) return
      e.preventDefault()
      // a section this page doesn't have (e.g. #contact on the privacy page) lives on the home page
      const here = url.pathname === location.pathname
      if (here && hashTarget(url.hash)) scrollToHash(url.hash, lenisRef.current, true)
      else navigate((here ? '/' : url.pathname) + url.hash)
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [navigate])

  // New route: jump to the hash target, or to the top
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      if (hash) scrollToHash(hash, lenisRef.current, false)
      else if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: true })
      else window.scrollTo(0, 0)
    })
    return () => cancelAnimationFrame(id)
  }, [pathname, hash])

  // Per-page motion
  useEffect(() => {
    const cleanups: Array<() => void> = []

    // .in marks things that have been seen once; only small decorations use it (stat accent lines)
    const seen = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return
        en.target.classList.add('in')
        seen.unobserve(en.target)
      })
    }, { threshold: 0.15 })
    document.querySelectorAll('[data-anim], .stats-grid > div').forEach((t) => seen.observe(t))
    cleanups.push(() => seen.disconnect())

    // Pause decorative CSS animations while off-screen
    const pauser = new IntersectionObserver((entries) => {
      entries.forEach((en) => en.target.classList.toggle('paused', !en.isIntersecting))
    })
    document.querySelectorAll('.hero, .cta-box, .chat').forEach((el) => pauser.observe(el))
    cleanups.push(() => pauser.disconnect())

    // Product mock-ups loop only while on screen
    if (!prefersReducedMotion()) {
      const live = new IntersectionObserver((entries) => {
        entries.forEach((en) => en.target.classList.toggle('live', en.isIntersecting))
      }, { threshold: 0.25 })
      document.querySelectorAll('.mock').forEach((el) => live.observe(el))
      cleanups.push(() => live.disconnect())
    }

    if (!prefersReducedMotion()) {
      let stop: (() => void) | undefined
      let cancelled = false
      loadEngine().then(({ startPageMotion }) => { if (!cancelled) stop = startPageMotion() })
      cleanups.push(() => { cancelled = true; stop?.() })
    }

    return () => cleanups.forEach((fn) => fn())
  }, [pathname])
}

function hashTarget(hash: string) {
  if (hash === '#top') return document.body
  try { return document.querySelector<HTMLElement>(hash) } catch { return null }
}

function scrollToHash(hash: string, lenis: Lenis | null, smooth: boolean) {
  if (hash === '#top') {
    if (lenis) lenis.scrollTo(0, { duration: 1.4, immediate: !smooth })
    else window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' })
    return
  }
  let el: HTMLElement | null = null
  try { el = document.querySelector<HTMLElement>(hash) } catch { return }
  if (!el) return
  if (lenis) {
    // Sections can grow while we scroll past them (service cards expand), which leaves
    // Lenis with a stale scroll limit. Re-measure and correct once the scroll finishes.
    const target = el
    const settle = () => {
      lenis.resize()
      if (Math.abs(target.getBoundingClientRect().top + HEADER_OFFSET) > 4) {
        lenis.scrollTo(target, { offset: HEADER_OFFSET, duration: 0.6 })
      }
    }
    lenis.resize()
    lenis.scrollTo(el, { offset: HEADER_OFFSET, duration: smooth ? 1.4 : 0, immediate: !smooth, onComplete: settle })
    if (!smooth) requestAnimationFrame(settle)
  } else el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' })
  el.setAttribute('tabindex', '-1')
  el.focus({ preventScroll: true })
}

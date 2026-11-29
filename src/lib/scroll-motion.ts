import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/*
 * The heavy half of the site motion (GSAP, ScrollTrigger, Lenis). It is loaded with a
 * dynamic import from use-page-motion.ts, so it stays out of the startup bundle and
 * never delays the first paint.
 */

gsap.registerPlugin(ScrollTrigger)

/** Everything that enters with the site-wide reveal. Nested matches are skipped (the outer one carries them). */
const REVEAL = '[data-anim], .services-head > *, .sv'
/** The one entrance used across the site: fade in while rising this far (px). */
const RISE = 28

/** Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger stays in sync with it. */
export function startSmoothScroll() {
  const lenis = new Lenis({ lerp: 0.09, smoothWheel: true })
  lenis.on('scroll', ScrollTrigger.update)
  const tick = (time: number) => lenis.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  const onRefresh = () => lenis.resize()
  ScrollTrigger.addEventListener('refresh', onRefresh)
  return {
    lenis,
    stop: () => {
      ScrollTrigger.removeEventListener('refresh', onRefresh)
      gsap.ticker.remove(tick)
      lenis.destroy()
    },
  }
}

/** Scroll-driven motion for the current page. Returns its cleanup. */
export function startPageMotion() {
  let restore = () => {}
  const ctx = gsap.context(() => { restore = setupScrollMotion() })
  // Fonts and lazy images change layout after first paint: re-measure trigger positions
  const refresh = () => ScrollTrigger.refresh()
  document.fonts?.ready.then(refresh)
  window.addEventListener('load', refresh)
  return () => {
    window.removeEventListener('load', refresh)
    ctx.revert()
    restore()
  }
}

function setupScrollMotion() {
  const hero = document.querySelector<HTMLElement>('.hero')
  const mm = gsap.matchMedia()
  const vh = window.innerHeight

  // 1. The site-wide reveal. Only the outermost match animates, so nothing moves twice.
  // It drives the `translate` property (not `transform`) so hover effects keep working,
  // and plays on time (not scrubbed to the scroll), which keeps it smooth.
  const targets = gsap.utils.toArray<HTMLElement>(REVEAL).filter((el) =>
    !(hero && hero.contains(el)) && !el.parentElement?.closest(REVEAL))
  // only things that start below the fold are hidden
  const pending = targets.filter((el) => el.getBoundingClientRect().top > vh * 0.9)
  pending.forEach((el) => { el.style.opacity = '0'; el.style.translate = `0 ${RISE}px` })
  ScrollTrigger.batch(pending, {
    start: 'top 90%',
    once: true,
    onEnter: (batch) => {
      batch.forEach((el, i) => {
        const p = { v: 0 }
        gsap.to(p, {
          v: 1, duration: 0.9, delay: Math.min(i, 5) * 0.08, ease: 'power3.out',
          onUpdate: () => {
            ;(el as HTMLElement).style.opacity = String(p.v)
            ;(el as HTMLElement).style.translate = `0 ${(1 - p.v) * RISE}px`
          },
          onComplete: () => { (el as HTMLElement).style.removeProperty('opacity'); (el as HTMLElement).style.removeProperty('translate') },
        })
      })
    },
  })
  const restore = () => pending.forEach((el) => { el.style.removeProperty('opacity'); el.style.removeProperty('translate') })

  // 2. Follow one enquiry: the signal runs through the stations
  setupFlow(mm)

  // 3. Channel strip slides sideways while it crosses the viewport
  const ticker = document.querySelector('.ticker-track')
  if (ticker) {
    gsap.fromTo(ticker, { xPercent: 0 }, {
      xPercent: -38, ease: 'none',
      scrollTrigger: { trigger: '.ticker', start: 'top bottom', end: 'bottom top', scrub: 0.6 },
    })
  }

  return restore
}

/** "Follow one enquiry": fill the rail with the scroll and light each station as the signal reaches it. */
function setupFlow(mm: gsap.MatchMedia) {
  const section = document.querySelector<HTMLElement>('.flow')
  if (!section) return
  const fill = section.querySelector<HTMLElement>('.flow-fill')
  const stations = gsap.utils.toArray<HTMLElement>('.flow .station')
  if (!fill || !stations.length) return
  const light = (p: number) => {
    stations.forEach((st, i) => st.classList.toggle('on', p >= (i / (stations.length - 1)) * 0.96 - 0.001 && p > 0.01))
  }

  mm.add({ wide: '(min-width: 1024px)', narrow: '(max-width: 1023px)' }, (ctx) => {
    section.classList.add('flow-live')
    light(0)
    if (ctx.conditions?.wide) {
      // pinned: the scroll drives the signal left to right
      gsap.fromTo(fill, { scaleX: 0, scaleY: 1 }, {
        scaleX: 1, ease: 'none',
        scrollTrigger: { trigger: '.flow-pin', start: 'top top', end: '+=140%', pin: true, scrub: 0.6, onUpdate: (st) => light(st.progress) },
      })
    } else {
      // phones: the rail fills top to bottom as the list scrolls past
      gsap.fromTo(fill, { scaleY: 0, scaleX: 1 }, {
        scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: '.flow-track', start: 'top 70%', end: 'bottom 55%', scrub: 0.6, onUpdate: (st) => light(st.progress) },
      })
    }
    return () => { section.classList.remove('flow-live'); light(1) }
  })
}

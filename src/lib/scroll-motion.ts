import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/*
 * The heavy half of the site motion (GSAP, ScrollTrigger, Lenis). It is loaded with a
 * dynamic import from use-page-motion.ts, so it stays out of the startup bundle and
 * never delays the first paint.
 */

gsap.registerPlugin(ScrollTrigger)
// Phones show and hide the address bar while scrolling, which resizes the viewport:
// don't re-measure every trigger for that (it makes pinned sections jump)
ScrollTrigger.config({ ignoreMobileResize: true })

/** Everything that enters with the site-wide reveal. Nested matches are skipped (the outer one carries them). */
const REVEAL = '[data-anim]:not(.split), .services-intro, .sv'
/** The one entrance used across the site: fade in while rising this far (px). */
const RISE = 28

let activeLenis: Lenis | null = null
const scrollToY = (y: number) => {
  if (activeLenis) activeLenis.scrollTo(y, { duration: 1.2 })
  else window.scrollTo({ top: y, behavior: 'smooth' })
}

/** Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger stays in sync with it. */
export function startSmoothScroll() {
  const lenis = new Lenis({ lerp: 0.09, smoothWheel: true })
  activeLenis = lenis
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
      if (activeLenis === lenis) activeLenis = null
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

  // 1. Follow one enquiry: the chat, CRM and calendar play out with the scroll.
  // Set up first: it pins the page, and everything below must be measured with that extra
  // scroll distance included (otherwise those entrances play before anyone can see them).
  setupFlow(mm)

  // 2. The site-wide reveal. Only the outermost match animates, so nothing moves twice.
  // It drives the `translate` property (not `transform`) so hover effects keep working,
  // and plays on time (not scrubbed to the scroll), which keeps it smooth.
  const steps = document.querySelector<HTMLElement>('.steps')
  const dealt = steps && window.matchMedia('(min-width: 900px)').matches && steps.getBoundingClientRect().top > vh * 0.9
    ? gsap.utils.toArray<HTMLElement>('.step-card', steps) : []
  const targets = gsap.utils.toArray<HTMLElement>(REVEAL).filter((el) =>
    !(hero && hero.contains(el)) && !el.parentElement?.closest(REVEAL) && !dealt.includes(el))
  // only things that start below the fold are hidden
  const pending = targets.filter((el) => el.getBoundingClientRect().top > vh * 0.9)
  pending.forEach((el) => { el.style.opacity = '0'; el.style.translate = `0 ${RISE}px` })
  const settle = (el: HTMLElement) => ['opacity', 'translate', 'rotate', 'will-change'].forEach((p) => el.style.removeProperty(p))
  ScrollTrigger.batch(pending, {
    start: 'top 90%',
    once: true,
    onEnter: (batch) => {
      batch.forEach((el, i) => {
        // a compositor layer only while it moves, so the first frame doesn't stutter
        ;(el as HTMLElement).style.willChange = 'opacity, translate'
        const p = { v: 0 }
        gsap.to(p, {
          v: 1, duration: 0.9, delay: Math.min(i, 5) * 0.08, ease: 'power3.out',
          onUpdate: () => {
            ;(el as HTMLElement).style.opacity = String(p.v)
            ;(el as HTMLElement).style.translate = `0 ${(1 - p.v) * RISE}px`
          },
          onComplete: () => settle(el as HTMLElement),
        })
        const photo = el.querySelector<HTMLElement>('.photo')
        if (photo) uncover(photo, Math.min(i, 5) * 0.12)
      })
    },
  })

  // 3. Section headings: the words rise out of a mask, one after the other
  const headings = gsap.utils.toArray<HTMLElement>('.split[data-anim]').filter((el) =>
    !(hero && hero.contains(el)) && el.getBoundingClientRect().top > vh * 0.9)
  headings.forEach((h) => {
    const words = h.querySelectorAll('.wi')
    h.classList.add('masked')
    gsap.set(words, { yPercent: 130 })
    ScrollTrigger.create({
      trigger: h, start: 'top 88%', once: true,
      onEnter: () => gsap.to(words, {
        yPercent: 0, duration: 1, ease: 'expo.out', stagger: { each: 0.055, amount: words.length > 8 ? 0.45 : undefined },
        onComplete: () => { h.classList.remove('masked'); gsap.set(words, { clearProps: 'all' }) },
      }),
    })
  })

  // 4. "How we work": the three cards are dealt from one stack (desktop)
  if (steps && dealt.length) {
    const mid = (dealt.length - 1) / 2
    const place = (el: HTMLElement, i: number, p: number) => {
      const off = (mid - i) * (1 - p)
      el.style.translate = `${off * 92}% ${(1 - p) * 70}px`
      el.style.rotate = `${-off * 7}deg`
    }
    dealt.forEach((el, i) => { el.style.opacity = '0'; place(el, i, 0) })
    ScrollTrigger.create({
      trigger: steps, start: 'top 78%', once: true,
      onEnter: () => {
        const p = { v: 0, o: 0 }
        dealt.forEach((el) => { el.style.willChange = 'translate, rotate, opacity' })
        gsap.to(p, { o: 1, duration: 0.35, ease: 'power1.out' })
        gsap.to(p, {
          v: 1, duration: 1.3, ease: 'expo.inOut',
          onUpdate: () => { for (let i = 0; i < dealt.length; i++) { place(dealt[i], i, p.v); dealt[i].style.opacity = String(p.o) } },
          onComplete: () => dealt.forEach(settle),
        })
      },
    })
  }

  const restore = () => {
    ;[...pending, ...dealt].forEach(settle)
    headings.forEach((h) => h.classList.remove('masked'))
    document.querySelectorAll<HTMLElement>('.founder .photo').forEach(settlePhoto)
  }

  // 5. The hero sinks back as the first panel slides over it (where the hero is sticky)
  const inner = hero?.querySelector('.hero-inner')
  const panel = document.querySelector('.hero-stack > .panel')
  if (inner && panel) {
    mm.add('(min-width: 768px)', () => {
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: panel, start: 'top bottom', end: 'top 15%', scrub: true } })
        .to(inner, { scale: 0.92, y: -30, opacity: 0.2 }, 0)
        .to('.hero-chips', { scale: 1.1, opacity: 0 }, 0)
    })
  }

  // 6. Channel strip slides sideways while it crosses the viewport, and leans with the scroll speed
  const ticker = document.querySelector('.ticker-track')
  if (ticker) {
    gsap.fromTo(ticker, { xPercent: 0 }, {
      xPercent: -38, ease: 'none',
      scrollTrigger: { trigger: '.ticker', start: 'top bottom', end: 'bottom top', scrub: 0.6 },
    })
    const lean = gsap.quickTo(ticker, 'skewX', { duration: 0.6, ease: 'power3.out' })
    const upright = () => lean(0)
    ScrollTrigger.create({
      trigger: '.ticker', start: 'top bottom', end: 'bottom top',
      onUpdate: (self) => lean(gsap.utils.clamp(-7, 7, self.getVelocity() / 260)),
      onLeave: upright, onLeaveBack: upright,
    })
    ScrollTrigger.addEventListener('scrollEnd', upright)
    return () => { ScrollTrigger.removeEventListener('scrollEnd', upright); restore() }
  }

  return restore
}

/** A founder photo is uncovered from the bottom up while the picture eases back to its size. */
function uncover(photo: HTMLElement, delay: number) {
  const img = photo.firstElementChild as HTMLElement | null
  const p = { v: 0 }
  const draw = () => {
    photo.style.clipPath = `inset(${(1 - p.v) * 100}% 0 0 0 round 1.25rem)`
    if (img) img.style.scale = String(1.18 - 0.18 * p.v)
  }
  draw()
  gsap.to(p, { v: 1, duration: 1.2, delay, ease: 'expo.out', onUpdate: draw, onComplete: () => settlePhoto(photo) })
}
function settlePhoto(photo: HTMLElement) {
  photo.style.removeProperty('clip-path')
  ;(photo.firstElementChild as HTMLElement | null)?.style.removeProperty('scale')
}

/**
 * "Follow one enquiry": one scrubbed timeline plays the whole story (10 units, 2 per step).
 * The markup is the finished state; every tween here rewinds it, so scrolling back up
 * plays it in reverse and nothing is hidden when motion is off.
 * The step list follows the timeline's own (smoothed) progress, so it never runs ahead of the scene.
 */
function setupFlow(mm: gsap.MatchMedia) {
  const section = document.querySelector<HTMLElement>('.flow')
  if (!section?.querySelector('.flow-scene')) return
  const $ = (sel: string) => section.querySelector<HTMLElement>(sel)!
  const $$ = (sel: string) => gsap.utils.toArray<HTMLElement>(sel, section)
  const steps = $$('.fstep')
  const [m1, typing, m2, m3, m4, m5] = $$('.fs-row')
  const [skTeam, skStart, skOwner] = $$('.fs-skel')
  const [vTeam, vStart, vOwner] = $$('.fs-val')
  const header = document.querySelector('header')

  const setSteps = (p: number) => {
    const x = p * steps.length
    const cur = Math.min(steps.length - 1, Math.floor(x))
    steps.forEach((st, i) => {
      st.style.setProperty('--sp', gsap.utils.clamp(0, 1, x - i).toFixed(4))
      st.classList.toggle('cur', i === cur)
      st.classList.toggle('done', i < cur)
    })
  }
  const resetSteps = () => steps.forEach((st) => {
    st.style.removeProperty('--sp')
    st.classList.add('cur')
    st.classList.remove('done')
  })

  mm.add({ wide: '(min-width: 1024px)', narrow: '(max-width: 1023px)' }, (ctx) => {
    const wide = !!ctx.conditions?.wide
    section.classList.add('flow-live')
    setSteps(0)

    const tl = gsap.timeline({
      defaults: { duration: 0.5, ease: 'power2.out' },
      onUpdate: () => setSteps(tl.progress()),
      scrollTrigger: wide
        ? { trigger: '.flow-pin', start: 'top top', end: '+=260%', pin: true, anticipatePin: 1, scrub: 0.5, invalidateOnRefresh: true, refreshPriority: 1 }
        : {
            trigger: '.flow-stage',
            start: () => `top ${Math.round((header?.getBoundingClientRect().bottom ?? 72) + 12)}px`,
            end: '+=220%', pin: true, anticipatePin: 1, scrub: 0.5, invalidateOnRefresh: true, refreshPriority: 1,
          },
    })

    // a chat row opens (pushing older messages up) and its bubble pops in
    const say = (row: HTMLElement, at: number) => {
      tl.fromTo(row, { height: 0, marginTop: 0 }, { height: 'auto', marginTop: 8, duration: 0.45, ease: 'power2.inOut' }, at)
        .fromTo(row.querySelector('.fs-msg'), { autoAlpha: 0, y: 14, scale: 0.9 }, { autoAlpha: 1, y: 0, scale: 1, ease: 'back.out(1.6)' }, at + 0.12)
    }
    const swap = (from: HTMLElement | null, to: HTMLElement, at: number) => {
      if (from) tl.to(from, { autoAlpha: 0, y: -6, duration: 0.3 }, at)
      tl.fromTo(to, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.35 }, at + 0.1)
    }
    const fill = (skel: HTMLElement, val: HTMLElement, at: number) => {
      tl.fromTo(skel, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.25 }, at)
        .fromTo(val, { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: 0.4 }, at + 0.1)
    }

    // 1. Enquiry arrives (0-2)
    say(m1, 0.4)
    swap(null, $('.st1'), 0.9)
    // 2. AI replies (2-4): typing, then the answer replaces it
    tl.fromTo(typing, { height: 0, marginTop: 0 }, { height: 'auto', marginTop: 8, duration: 0.4, ease: 'power2.inOut' }, 2.2)
      .fromTo(typing.querySelector('.fs-msg'), { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1, duration: 0.3 }, 2.3)
      .to(typing, { height: 0, marginTop: 0, autoAlpha: 0, duration: 0.35, ease: 'power2.inOut' }, 3.0)
    say(m2, 3.05)
    tl.fromTo(m2.querySelector('.fs-meta'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 3.5)
    // 3. Lead qualified (4-6): the answer lands in the CRM
    say(m3, 4.3)
    fill(skTeam, vTeam, 4.9)
    fill(skStart, vStart, 5.1)
    tl.fromTo($('.fs-meter > span'), { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: 'power2.inOut' }, 5.0)
    swap($('.st1'), $('.st2'), 5.6)
    // 4. Call booked (6-8): a slot is picked and drops into the calendar
    say(m4, 6.2)
    tl.fromTo($('.fs-slot.pick'),
      { backgroundColor: 'rgba(255,255,255,0)', color: '#ffffff', borderColor: 'rgba(255,255,255,0.4)', scale: 1 },
      { backgroundColor: '#ffffff', color: '#1574d4', borderColor: '#ffffff', scale: 1.06, duration: 0.3 }, 6.85)
      .to($('.fs-slot.pick'), { scale: 1, duration: 0.3 }, 7.15)
      .fromTo($('.fs-event'),
        { clipPath: 'inset(0% 100% 0% 0% round 8px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 8px)', duration: 0.6, ease: 'power3.inOut' }, 7.0)
      .fromTo($('.fs-ring'), { autoAlpha: 0.8, scale: 0.97 }, { autoAlpha: 0, scale: 1.1, duration: 0.6, immediateRender: false }, 7.55)
    say(m5, 7.4)
    swap($('.st2'), $('.st3'), 7.7)
    // 5. CRM updated (8-10): owner assigned, team notified
    fill(skOwner, vOwner, 8.3)
    tl.fromTo($('.fs-toast'), { autoAlpha: 0, y: -14, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, ease: 'back.out(1.7)' }, 8.7)
      .to({}, { duration: 0.8 }, 9.2) // hold the finished scene for a moment before the pin releases

    // keep the pin first in line when this runs again after a resize
    ScrollTrigger.sort()

    // desktop: click a step to travel to that moment
    const hits = wide ? steps.map((st, i) => {
      const hit = document.createElement('button')
      hit.type = 'button'
      hit.className = 'fstep-hit'
      hit.setAttribute('aria-label', `Show step ${i + 1}: ${st.querySelector('b')?.textContent ?? ''}`)
      hit.addEventListener('click', () => {
        const t = tl.scrollTrigger
        if (t) scrollToY(t.start + (t.end - t.start) * ((i + 0.96) / steps.length))
      })
      st.append(hit)
      return hit
    }) : []

    return () => { hits.forEach((h) => h.remove()); section.classList.remove('flow-live'); resetSteps() }
  })
}

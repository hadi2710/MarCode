import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { useLocation } from 'react-router'
import { Brand, Btn } from './ui'

const NAV = [
  { href: '#solutions', label: 'Services' },
  { href: '#process', label: 'How we work' },
  { href: '#team', label: 'Team' },
  { href: '#faq', label: 'FAQ' },
  { href: '/case-studies', label: 'Case studies' },
]

/** Section links (#...) point at the home page from other pages; page links (/...) are used as they are. */
const navHref = (href: string, isHome: boolean) => (href.startsWith('/') || isHome ? href : `/${href}`)

/** The header slides in once the panel after the hero has climbed to this fraction of the viewport height from the top. */
const REVEAL_AT = 0.3

/**
 * Floating pill header: logo, section links (desktop), one CTA, plus the scroll progress bar.
 * It stays out of view over the hero and slides in once the next panel has covered most of it.
 * Keyboard users still reach it: focusing anything inside brings it in (see .pre-hero in App.css).
 */
export default function Header() {
  const { pathname } = useLocation()
  const isHome = pathname === '/'
  const headerRef = useRef<HTMLElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const menuBtnRef = useRef<HTMLButtonElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const glideRef = useRef<HTMLSpanElement>(null)
  /** The link for the section (or page) being read, and the one under the pointer or keyboard focus */
  const [section, setSection] = useState('')
  const [hovered, setHovered] = useState('')
  const active = isHome ? section : NAV.find((n) => n.href === pathname)?.href ?? ''
  const lit = hovered || active
  // starts hidden: every page opens on its hero, so the header never flashes in and out on load
  const [overHero, setOverHero] = useState(true)

  // One highlight glides between the links: it follows the pointer, then rests on the current section
  useLayoutEffect(() => {
    const glide = glideRef.current
    if (!glide) return
    const place = () => {
      const link = lit ? glide.parentElement?.querySelector<HTMLElement>(`[data-nav="${lit}"]`) : null
      if (!link) { glide.classList.remove('on'); return }
      const appearing = !glide.classList.contains('on')
      // coming from nowhere it fades in on the spot instead of sliding across
      if (appearing) glide.style.transition = 'opacity .25s'
      glide.style.transform = `translateX(${link.offsetLeft}px)`
      glide.style.width = `${link.offsetWidth}px`
      if (appearing) { void glide.offsetWidth; glide.style.transition = '' }
      glide.classList.add('on')
    }
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [lit])

  // Mobile menu: close on Escape (focus back to the toggle) or on a click outside the header
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setMenuOpen(false); menuBtnRef.current?.focus() } }
    const onDown = (e: PointerEvent) => { if (!headerRef.current?.contains(e.target as Node)) setMenuOpen(false) }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onDown) }
  }, [menuOpen])

  useEffect(() => {
    let ticking = false
    const update = () => {
      ticking = false
      const y = window.scrollY
      const h = document.documentElement.scrollHeight - window.innerHeight
      if (barRef.current) barRef.current.style.transform = `scaleX(${h > 0 ? y / h : 0})`
      setScrolled(y > 10)
      // Measure the panel that slides up over the hero, not the hero itself: the hero is sticky on
      // desktop, so its own position moves with the scroll and never "ends".
      const hero = document.querySelector<HTMLElement>('.hero')
      const next = (hero?.nextElementSibling ?? hero) as HTMLElement | null
      const edge = next ? (next === hero ? next.getBoundingClientRect().bottom : next.getBoundingClientRect().top) : 0
      setOverHero(!!hero && edge > window.innerHeight * REVEAL_AT)
      if (isHome) {
        const line = window.innerHeight * 0.4
        setSection(NAV.find((n) => {
          const r = n.href.startsWith('#') ? document.querySelector(n.href)?.getBoundingClientRect() : null
          return !!r && r.top <= line && r.bottom > line
        })?.href ?? '')
      }
    }
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update) } }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [pathname, isHome])

  const headerClass = [scrolled && 'scrolled', overHero && !menuOpen && 'pre-hero', menuOpen && 'menu-open'].filter(Boolean).join(' ')

  return (
    <>
      <div className={`progress${overHero ? ' pre-hero' : ''}`} ref={barRef} aria-hidden="true" />
      <header id="top" ref={headerRef} className={headerClass || undefined}>
        <div className="container">
          <div className="header-inner">
            <Brand href={isHome ? '#top' : '/'} />
            <nav className="nav" aria-label="Main" onPointerLeave={() => setHovered('')} onBlur={() => setHovered('')}>
              <span className="nav-glide" ref={glideRef} aria-hidden="true" />
              {NAV.map((n) => (
                <a
                  key={n.href}
                  href={navHref(n.href, isHome)}
                  className={`nav-link${lit === n.href ? ' lit' : ''}`}
                  data-nav={n.href}
                  aria-current={active === n.href ? (n.href.startsWith('/') ? 'page' : 'location') : undefined}
                  onPointerEnter={() => setHovered(n.href)}
                  onFocus={() => setHovered(n.href)}
                >
                  <span data-t={n.label}>{n.label}</span>
                </a>
              ))}
            </nav>
            <div className="header-end">
              <button
                ref={menuBtnRef}
                type="button"
                className="menu-btn"
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                onClick={() => setMenuOpen((o) => !o)}
              >
                <span className="menu-lines" aria-hidden="true"><span /><span /></span>
              </button>
              <Btn variant="accent" small href={isHome || pathname.startsWith('/services/') ? '#contact' : '/#contact'} data-book="header">Book a call</Btn>
            </div>
          </div>
          <AnimatePresence>
            {menuOpen && (
              <m.nav
                key="mobile-menu"
                id="mobile-menu"
                className="mobile-menu"
                aria-label="Main"
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98, transition: { duration: 0.15, ease: 'easeIn' } }}
              >
                {NAV.map((n) => (
                  <a key={n.href} href={navHref(n.href, isHome)} onClick={() => setMenuOpen(false)}>{n.label}</a>
                ))}
              </m.nav>
            )}
          </AnimatePresence>
        </div>
      </header>
    </>
  )
}

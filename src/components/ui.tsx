import { Fragment, useEffect, useRef, type AnchorHTMLAttributes, type ElementType } from 'react'
import { Link } from 'react-router'
import { ArrowIcon, Mark } from './icons'
import { canHover, prefersReducedMotion, springLoop } from '../lib/motion'

type BtnProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> & {
  children: string
  variant?: 'primary' | 'accent' | 'outline'
  small?: boolean
  block?: boolean
  /** Internal route (uses react-router Link) */
  to?: string
}

/** Pill button with text-roll label, fill-from-bottom hover and magnetic pull (mouse devices). */
export function Btn({ children, variant = 'primary', small, block, to, className = '', ...rest }: BtnProps) {
  const ref = useRef<HTMLAnchorElement>(null)
  const innerRef = useRef<HTMLSpanElement>(null)
  const cls = ['btn', `btn-${variant}`, small && 'btn-sm', block && 'btn-block', className].filter(Boolean).join(' ')

  useEffect(() => {
    const el = ref.current
    const inner = innerRef.current
    if (!el || !inner || block || !canHover() || prefersReducedMotion()) return
    // [x, y] offset of the button; the label moves half as far for a little depth
    // on a light spring, so the button settles back with a small, natural give
    const offset = springLoop(2, ([x, y]) => {
      const still = x === 0 && y === 0
      el.style.transform = still ? '' : `translate3d(${x}px,${y}px,0)`
      inner.style.transform = still ? '' : `translate3d(${x / 2}px,${y / 2}px,0)`
    })
    const move = (e: MouseEvent) => {
      // measure the resting position: subtract the offset the button already has
      const r = el.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width / 2 - offset.current[0])
      const dy = e.clientY - (r.top + r.height / 2 - offset.current[1])
      offset.set([dx * 0.3, dy * 0.4])
    }
    const leave = () => offset.set([0, 0])
    el.addEventListener('mousemove', move)
    el.addEventListener('mouseleave', leave)
    return () => {
      el.removeEventListener('mousemove', move)
      el.removeEventListener('mouseleave', leave)
      offset.stop()
      el.style.transform = ''
      inner.style.transform = ''
    }
  }, [block])

  const content = (
    <span className="magnet-inner" ref={innerRef}>
      <span className="btn-label"><span data-t={children}>{children}</span></span>
      {variant !== 'outline' && <ArrowIcon className="arrow" />}
    </span>
  )

  if (to) return <Link ref={ref} to={to} className={cls} {...rest}>{content}</Link>
  return <a ref={ref} className={cls} {...rest}>{content}</a>
}

/** Each word in its own mask, so headings can rise in word by word (scroll-motion.ts). */
const words = (text: string) => text.split(/( +)/).map((w, i) =>
  w.trim() ? <span key={i} className="w"><span className="wi">{w}</span></span> : w)

/**
 * Section heading. Wrap words in *asterisks* to set them in the italic serif accent,
 * e.g. "Let’s put AI *to work for you.*" The text stays real text (no aria-label override).
 */
export function SplitText({ as: Tag = 'h2', text, id, className = '' }: { as?: ElementType; text: string; id?: string; className?: string }) {
  const parts = text.trim().split(/(\*[^*]+\*)/).filter(Boolean)
  return (
    <Tag id={id} className={`split ${className}`.trim()} data-anim="split">
      {parts.map((part, i) =>
        part.startsWith('*') && part.endsWith('*')
          ? <span key={i} className="acc">{words(part.slice(1, -1))}</span>
          : <Fragment key={i}>{words(part)}</Fragment>,
      )}
    </Tag>
  )
}

/**
 * Logo + wordmark. `href` starting with "#" scrolls on the current page; anything else is a route.
 * Without `href` it is a plain (non-link) lockup that reads as "MarCode Growth".
 */
export function Brand({ href, className = '' }: { href?: string; className?: string }) {
  const cls = `brand ${className}`.trim()
  const inner = (
    <>
      <span className="mark"><Mark /></span>
      <span className="brand-text" aria-hidden="true">
        <span className="wm">Mar<span>code</span></span>
        <span className="tag">Growth</span>
      </span>
    </>
  )
  if (!href) return <p className={cls}>{inner}<span className="sr-only">MarCode Growth</span></p>
  return href.startsWith('#')
    ? <a href={href} className={cls} aria-label="MarCode Growth home">{inner}</a>
    : <Link to={href} className={cls} aria-label="MarCode Growth home">{inner}</Link>
}

export function Label({ children }: { children: string }) {
  return <p className="label" data-anim="blur">{children}</p>
}

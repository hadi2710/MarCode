import { Fragment, useEffect, useRef, type AnchorHTMLAttributes, type ElementType } from 'react'
import { Link } from 'react-router'
import { ArrowIcon, Mark } from './icons'
import { canHover, prefersReducedMotion } from '../lib/motion'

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
    const ease = 'transform .5s cubic-bezier(.2,.8,.2,1)'
    const base = getComputedStyle(el).transition
    el.style.transition = (base ? base + ',' : '') + ease
    inner.style.transition = ease
    const move = (e: MouseEvent) => {
      const r = el.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height / 2)
      el.style.transform = `translate(${dx * 0.3}px,${dy * 0.4}px)`
      inner.style.transform = `translate(${dx * 0.15}px,${dy * 0.2}px)`
    }
    const leave = () => { el.style.transform = ''; inner.style.transform = '' }
    el.addEventListener('mousemove', move)
    el.addEventListener('mouseleave', leave)
    return () => {
      el.removeEventListener('mousemove', move)
      el.removeEventListener('mouseleave', leave)
      el.style.transition = ''
      leave()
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
          ? <span key={i} className="acc">{part.slice(1, -1)}</span>
          : <Fragment key={i}>{part}</Fragment>,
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

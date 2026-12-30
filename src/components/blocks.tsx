import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { Blocks, Bot } from 'lucide-react'
import { ArrowIcon, CheckIcon } from './icons'
import { ServiceMock } from './mocks'
import { Label, SplitText } from './ui'
import { useTilt } from '../hooks/use-tilt'
import { canHover, prefersReducedMotion, springLoop } from '../lib/motion'
import { capabilities, processSteps, type Service } from '../data/site'
import { CAPABILITY_ICONS, SERVICE_ICONS, STEP_ICONS, type Chip } from '../data/visuals'

/** How far each chip drifts with the pointer (px at the screen edge): nearer chips move more, some the other way. */
const DEPTH = [26, -18, 14, -22, 20, -28]

export function HeroChips({ chips }: { chips: Chip[] }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const box = ref.current
    const hero = box?.closest<HTMLElement>('.hero')
    if (!box || !hero || !canHover() || prefersReducedMotion()) return
    const els = Array.from(box.querySelectorAll<HTMLElement>('.chip'))
    const drift = springLoop(2, ([x, y]) => {
      for (let i = 0; i < els.length; i++) els[i].style.transform = `translate3d(${(x * DEPTH[i]).toFixed(2)}px,${(y * DEPTH[i]).toFixed(2)}px,0)`
    }, { stiffness: 60, damping: 16, mass: 1, precision: 0.0005 })
    const move = (e: MouseEvent) => drift.set([(e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1])
    const leave = () => drift.set([0, 0])
    hero.addEventListener('mousemove', move, { passive: true })
    hero.addEventListener('mouseleave', leave)
    return () => {
      hero.removeEventListener('mousemove', move)
      hero.removeEventListener('mouseleave', leave)
      drift.stop()
    }
  }, [])
  return (
    <div className="hero-chips" aria-hidden="true" ref={ref}>
      {chips.slice(0, 6).map(({ icon: Icon, text }, i) => (
        <span key={text} className={`chip c${i + 1}`}><span className="chip-ic"><Icon /></span>{text}</span>
      ))}
    </div>
  )
}

/** Channels strip: moves sideways with the scroll. */
export function Ticker() {
  return (
    <section className="ticker" aria-label="Channels and tasks we automate">
      <ul className="ticker-track">
        {[...capabilities, ...capabilities].map((c, i) => {
          const Icon = CAPABILITY_ICONS[i % capabilities.length]
          return (
            <li key={i} className="tile" aria-hidden={i >= capabilities.length || undefined}>
              <Icon /><span>{c}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** "How we work": three overlapping cards. */
export function ProcessSection({ title = 'From first call to *live agent.*' }: { title?: string }) {
  return (
    <section className="block" id="process" aria-labelledby="process-title">
      <div className="container">
        <div className="section-head center">
          <Label>How we work</Label>
          <SplitText id="process-title" text={title} />
          <p data-anim="up">The harder the work behind the scenes, the more effortless it feels for your customer. Three steps, no surprises.</p>
        </div>
        <ol className="steps">
          {processSteps.map((st, i) => {
            const Icon = STEP_ICONS[st.id] ?? Blocks
            return (
              <li key={st.id} className={`step-card s${i + 1}`} data-anim="up">
                <span className="step-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="step-icon" aria-hidden="true"><Icon strokeWidth={1.5} /></span>
                <h3>{st.title}</h3>
                <p>{st.text}</p>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}

/** A "What we build" card linking to the service page. `n` is its 1-based number across all services. */
export function ServiceCard({ s, n, pos }: { s: Service; n: number; pos: number }) {
  const Icon = SERVICE_ICONS[s.id] ?? Bot
  const tilt = useTilt<HTMLAnchorElement>()
  return (
    <li className={`sv sv${pos}`}>
      <Link ref={tilt} className="sv-card" to={`/services/${s.id}`} aria-labelledby={`sv-${s.id}`}>
        <ServiceMock id={s.id} />
        <span className="sv-top">
          <span className="sv-icon" aria-hidden="true"><Icon strokeWidth={1.75} /></span>
          <span className="sv-num" aria-hidden="true">{String(n).padStart(2, '0')}</span>
        </span>
        <h3 className="sv-title" id={`sv-${s.id}`}>{s.title}</h3>
        <p className="sv-text">{s.cardText}</p>
        <ul className="sv-points">
          {s.outcomes.slice(0, 3).map((o) => <li key={o}><CheckIcon />{o}</li>)}
        </ul>
        <span className="sv-more">Learn more <span className="sv-arrow"><ArrowIcon /></span></span>
      </Link>
    </li>
  )
}

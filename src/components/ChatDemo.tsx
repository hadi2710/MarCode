import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { CheckIcon, Mark, ReplayIcon } from './icons'
import { canHover, prefersReducedMotion, springLoop } from '../lib/motion'

// Pause before each step appears (ms). Index 2 is the typing indicator.
const DELAYS = [300, 700, 900, 1500, 300, 1400, 1200, 900, 1500]
const TYPING_STEP = 2
const SLOTS_STEP = 7
const STEP_COUNT = DELAYS.length
const GAP = 11

const open = { type: 'spring', bounce: 0, visualDuration: 0.35 } as const
const pop = { type: 'spring', bounce: 0.35, visualDuration: 0.4 } as const

/**
 * One step of the conversation. Its row opens smoothly (so the card grows instead of jumping)
 * while the bubble inside pops in; on exit the row folds away.
 */
function Row({ className, children, still = false }: { className: string; children: ReactNode; still?: boolean }) {
  return (
    <m.div
      className="chat-row"
      initial={{ height: 0, marginTop: 0 }}
      animate={{ height: 'auto', marginTop: GAP }}
      exit={{ height: 0, marginTop: 0, opacity: 0, transition: { ...open, visualDuration: 0.25 } }}
      transition={open}
    >
      <m.div
        className={className}
        initial={still ? false : { opacity: 0, y: 12, scale: 0.85 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={pop}
      >
        {children}
      </m.div>
    </m.div>
  )
}

/** "Website assistant" conversation that plays when scrolled into view, and replays each time it comes back. */
export default function ChatDemo() {
  const reduce = prefersReducedMotion()
  const [shown, setShown] = useState(reduce ? STEP_COUNT : 0)
  const [picked, setPicked] = useState(reduce)
  const timers = useRef<number[]>([])
  const chatRef = useRef<HTMLElement>(null)

  const play = useCallback(() => {
    timers.current.forEach(clearTimeout)
    // reset on the next tick (keeps state updates out of the effect body)
    timers.current = [window.setTimeout(() => { setShown(0); setPicked(false) }, 0)]
    let t = 0
    for (let i = 0; i < STEP_COUNT; i++) {
      t += DELAYS[i]
      timers.current.push(window.setTimeout(() => {
        setShown(i + 1)
        if (i === SLOTS_STEP) timers.current.push(window.setTimeout(() => setPicked(true), 850))
      }, t))
    }
  }, [])

  useEffect(() => {
    if (reduce) return
    const chat = chatRef.current!
    // play the first time it's seen, and again each time it comes back into view
    let ready = true
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) { ready = true; return }
      if (ready) { ready = false; play() }
    }, { threshold: 0.3 })
    io.observe(chat)

    // Gentle 3D tilt toward the mouse ([rotateY, rotateX] in degrees), on a spring so it stays
    // smooth when the pointer changes direction
    const hover = canHover()
    const tilt = springLoop(2, ([ry, rx]) => {
      chat.style.transform = ry === 0 && rx === 0 ? '' : `perspective(1000px) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg)`
    }, { stiffness: 140, damping: 18, mass: 1 })
    const move = (e: MouseEvent) => {
      const r = chat.getBoundingClientRect()
      chat.classList.add('tilting')
      tilt.set([((e.clientX - r.left) / r.width - 0.5) * 8, -((e.clientY - r.top) / r.height - 0.5) * 8])
    }
    const leave = () => { chat.classList.remove('tilting'); tilt.set([0, 0]) }
    if (hover) { chat.addEventListener('mousemove', move); chat.addEventListener('mouseleave', leave) }

    return () => {
      timers.current.forEach(clearTimeout)
      io.disconnect()
      chat.removeEventListener('mousemove', move)
      chat.removeEventListener('mouseleave', leave)
      tilt.stop()
      chat.style.transform = ''
    }
  }, [play, reduce])

  const finished = shown >= STEP_COUNT && !reduce
  // A step is visible once reached; the typing dots leave when the next message lands.
  const on = (i: number) => i < shown && !(i === TYPING_STEP && (shown > i + 1 || reduce))

  return (
    <figure
      className="chat"
      ref={chatRef}
      data-cursor-text="Replay"
      aria-label="Example conversation with an AI website assistant"
      onClick={() => { if (finished) play() }}
    >
      <figcaption className="sr-only">
        Example: a website visitor asks about a consultation at 11:42 pm. The AI assistant replies in 4 seconds, asks a qualifying
        question, offers time slots and books a call for Thursday at 3 pm, then adds the lead to the CRM.
      </figcaption>
      <div className="chat-head" aria-hidden="true">
        <Mark className="chat-mark" />
        <div><strong>Website assistant</strong><span className="status">Online now</span></div>
      </div>
      <div className="chat-body" aria-hidden="true">
        <AnimatePresence initial={false}>
          {on(0) && <Row key="s0" className="meta">Today, 11:42 pm</Row>}
          {on(1) && <Row key="s1" className="msg in">Hi, do you do consultations this week? Looking to get started soon.</Row>}
          {on(2) && <Row key="s2" className="typing"><span /><span /><span /></Row>}
          {on(3) && <Row key="s3" className="msg out">Yes we do! Quick question so I can match you with the right person: is this for a business with more than 10 staff?</Row>}
          {on(4) && <Row key="s4" className="meta out">Replied in <span className="fast">4 seconds</span></Row>}
          {on(5) && <Row key="s5" className="msg in">Yes, about 25 of us.</Row>}
          {on(6) && <Row key="s6" className="msg out">Perfect. Here’s what’s open this week:</Row>}
          {on(7) && (
            <Row key="s7" className="slots" still>
              {['Wed 10:00 am', 'Thu 3:00 pm', 'Fri 11:30 am'].map((s, i) => {
                const isPick = i === 1 && picked
                return (
                  <m.span
                    key={s}
                    className={`slot${isPick ? ' picked' : ''}`}
                    initial={reduce ? false : { opacity: 0, y: 10, scale: 0.8 }}
                    animate={isPick && !reduce
                      ? { opacity: 1, y: 0, scale: [1, 0.88, 1.08, 1], transition: { duration: 0.5, ease: 'easeInOut' } }
                      : { opacity: 1, y: 0, scale: 1, transition: { ...pop, delay: i * 0.1 } }}
                  >
                    {s}
                  </m.span>
                )
              })}
            </Row>
          )}
          {on(8) && (
            <Row key="s8" className="booked">
              <CheckIcon strokeWidth={2.2} />
              <span>Call booked for Thu 3:00 pm. Lead added to CRM and your team notified.</span>
            </Row>
          )}
        </AnimatePresence>
      </div>
      <button
        className={`replay${finished ? ' visible' : ''}`}
        type="button"
        tabIndex={finished ? 0 : -1}
        aria-label="Replay the example conversation"
        onClick={(e) => { e.stopPropagation(); play() }}
      >
        <ReplayIcon />Replay
      </button>
    </figure>
  )
}

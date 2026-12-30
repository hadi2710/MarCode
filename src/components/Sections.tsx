import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import * as m from 'motion/react-m'
import { CALENDLY_URL, EMAIL, type Faq } from '../data/site'
import { calendlyUrl, isCalendlyEvent, onBookingRequest, requestBooking, type BookingRequest } from '../lib/booking'
import { CalendarIcon, CheckIcon, ClockIcon, Mark, VideoIcon } from './icons'
import { Btn, Label, SplitText } from './ui'

export function FaqSection({ faqs, title, label = 'FAQ', id = 'faq' }: { faqs: Faq[]; title: string; label?: string; id?: string }) {
  return (
    <section className="block tight faq-section" id={id} aria-labelledby={`${id}-title`}>
      <div className="container faq-wrap">
        <div className="section-head">
          <Label>{label}</Label>
          <SplitText id={`${id}-title`} text={title} />
          <p data-anim="up">Can’t find what you’re looking for? Ask us directly and a person will reply within one working day.</p>
          <Btn variant="outline" href="#contact" data-anim="up">Ask a question</Btn>
        </div>
        <div className="faq">
          {faqs.map((faq, i) => <FaqItem key={faq.id} faq={faq} i={i} />)}
        </div>
      </div>
    </section>
  )
}

/** A native <details> whose answer slides open and shut; `open` stays on the element until the answer has closed. */
function FaqItem({ faq, i }: { faq: Faq; i: number }) {
  const [open, setOpen] = useState(false)
  const [rendered, setRendered] = useState(false)
  const reduce = useReducedMotion()
  const toggle = (e: MouseEvent) => {
    e.preventDefault()
    if (open) setOpen(false)
    else { setRendered(true); setOpen(true) }
  }
  return (
    <details
      data-anim="up"
      open={rendered}
      className={open ? 'is-open' : undefined}
      style={{ '--d': `${(i * 0.06).toFixed(2)}s` } as CSSProperties}
    >
      <summary onClick={toggle}>{faq.question}</summary>
      <AnimatePresence initial={false} onExitComplete={() => setRendered(false)}>
        {open && (
          <m.div
            key="answer"
            style={{ overflow: 'hidden' }}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={reduce ? { duration: 0 } : { type: 'spring', bounce: 0, visualDuration: 0.35 }}
          >
            <p>{faq.answer}</p>
          </m.div>
        )}
      </AnimatePresence>
    </details>
  )
}

export function ContactSection({ title = 'Let’s put AI *to work for you.*' }: { title?: string }) {
  return (
    <section className="cta" id="contact" aria-labelledby="contact-title">
      <div className="container">
        <div className="cta-box" data-anim="up">
          <div className="cta-copy" data-cursor-text="Let’s talk">
            <SplitText id="contact-title" text={title} />
            <p>Book a free 30-minute strategy call. We’ll look at how enquiries reach you today and show you where an agent would save the most time.</p>
            <ul className="cta-points">
              <li><CheckIcon />No commitment, no hard sell</li>
              <li><CheckIcon />A clear plan you can use even if you don’t hire us</li>
              <li><CheckIcon />Instant booking confirmation</li>
            </ul>
            <p className="cta-mail">Prefer email? <a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
          </div>

          <BookingCard />
          <Mark className="cta-mark" sizes="288px" lazy />
        </div>
      </div>
    </section>
  )
}

/**
 * The booking card. "Choose a time" (or any "Book a call" button, or the chat assistant) swaps it
 * for Calendly's calendar right here on the page. The calendar only loads once asked for, so
 * visitors who never book don't download it.
 */
function BookingCard() {
  const [request, setRequest] = useState<BookingRequest | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [slow, setSlow] = useState(false)
  const [height, setHeight] = useState(700)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const focusOnOpen = useRef(false)

  const current = useRef<BookingRequest | null>(null)

  useEffect(() => onBookingRequest((r) => {
    // already open with the same details: keep the calendar where the visitor left it
    if (current.current && current.current.details === r.details) return
    current.current = r
    setLoaded(false)
    setSlow(false)
    setRequest(r)
  }), [])

  // A blocked or very slow calendar shouldn't leave the visitor waiting: offer the direct link
  useEffect(() => {
    if (!request || loaded) return
    const t = window.setTimeout(() => setSlow(true), 8000)
    return () => clearTimeout(t)
  }, [request, loaded])

  // Calendly reports its content height, so the frame never needs its own scrollbar
  useEffect(() => {
    if (!request) return
    const onMessage = (e: MessageEvent) => {
      if (!isCalendlyEvent(e, 'calendly.page_height')) return
      const h = parseInt(String(e.data.payload?.height), 10)
      if (h > 0) setHeight(Math.max(560, Math.min(h, 1200)))
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [request])

  useEffect(() => {
    if (request && focusOnOpen.current) { focusOnOpen.current = false; headingRef.current?.focus() }
  }, [request])

  if (!request) {
    return (
      <div className="book">
        <div className="book-head">
          <span className="cal"><CalendarIcon /></span>
          <div><h3>Free strategy call</h3><p>Pick a time that suits you</p></div>
        </div>
        <ul className="book-meta">
          <li><ClockIcon />30 minutes</li>
          <li><VideoIcon />Video call, link sent on booking</li>
          <li><CheckIcon strokeWidth={2} />Walk away with a clear automation plan</li>
        </ul>
        <Btn
          variant="primary"
          href={CALENDLY_URL}
          onClick={(e) => { e.preventDefault(); focusOnOpen.current = true; requestBooking({ source: 'contact' }) }}
        >
          Choose a time
        </Btn>
        <p className="fine">Pick a slot right here. No payment, no commitment.</p>
      </div>
    )
  }

  return (
    <div className="book is-embed">
      <div className="book-embed-head">
        <h3 ref={headingRef} tabIndex={-1}>Choose a time for your call</h3>
        <a href={calendlyUrl(request, false)} target="_blank" rel="noopener">
          Open in a new tab<span className="sr-only"> (Calendly)</span>
        </a>
      </div>
      <div className="book-embed" style={{ height }}>
        <div className={`book-skel${loaded ? ' done' : ''}`}>
          <p className="book-skel-note" role="status">
            {loaded ? '' : slow
              ? <>This is taking longer than usual. <a href={calendlyUrl(request, false)} target="_blank" rel="noopener">Open the calendar in a new tab</a></>
              : 'Loading the calendar…'}
          </p>
          <div className="book-skel-days" aria-hidden="true">{Array.from({ length: 35 }, (_, i) => <span key={i} style={{ '--i': (i % 7) + Math.floor(i / 7) } as CSSProperties} />)}</div>
        </div>
        <iframe
          src={calendlyUrl(request)}
          title="Book a free 30-minute strategy call with MarCode Growth (Calendly)"
          onLoad={() => setLoaded(true)}
          className={loaded ? 'ready' : undefined}
        />
      </div>
    </div>
  )
}

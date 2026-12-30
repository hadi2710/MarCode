import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { getConsent, needsConsent, onConsentReset, setConsent, type Consent } from '../lib/analytics'

/**
 * Cookie choice, shown only when Google Analytics is configured (the site sets no other cookies of
 * its own). Accept and Decline are equally easy, and nothing is loaded until the visitor accepts.
 * The footer's "Cookie settings" brings it back.
 */
export default function CookieBanner() {
  const [open, setOpen] = useState(() => needsConsent && getConsent() === null)
  const ref = useRef<HTMLElement>(null)
  const reopened = useRef(false)

  useEffect(() => onConsentReset(() => { reopened.current = true; setOpen(true) }), [])
  // when reopened from the footer, move focus to it so keyboard users land on the choice
  useEffect(() => {
    if (open && reopened.current) { reopened.current = false; ref.current?.focus() }
  }, [open])

  const choose = (v: Consent) => { setConsent(v); setOpen(false) }
  return (
    <AnimatePresence>
      {open && (
        <m.section
          key="cookie"
          className="cookie"
          ref={ref}
          tabIndex={-1}
          aria-labelledby="cookie-title"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16, transition: { duration: 0.2, ease: 'easeIn' } }}
        >
          <h2 id="cookie-title" className="cookie-title">Cookies</h2>
          <p>
            We’d like to use Google Analytics cookies to see how the site is used and improve it. They’re off unless you
            accept. <Link to="/privacy">Privacy policy</Link>
          </p>
          <div className="cookie-actions">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => choose('denied')}>Decline</button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => choose('granted')}>Accept</button>
          </div>
        </m.section>
      )}
    </AnimatePresence>
  )
}

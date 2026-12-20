import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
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

  if (!open) return null
  const choose = (v: Consent) => { setConsent(v); setOpen(false) }
  return (
    <section className="cookie" ref={ref} tabIndex={-1} aria-labelledby="cookie-title">
      <h2 id="cookie-title" className="cookie-title">Cookies</h2>
      <p>
        We’d like to use Google Analytics cookies to see how the site is used and improve it. They’re off unless you
        accept. <Link to="/privacy">Privacy policy</Link>
      </p>
      <div className="cookie-actions">
        <button type="button" className="btn btn-outline btn-sm" onClick={() => choose('denied')}>Decline</button>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => choose('granted')}>Accept</button>
      </div>
    </section>
  )
}

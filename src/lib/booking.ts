/**
 * "Book a call": one place that
 * - tracks every booking click (analytics event "book_call_click", with where it came from)
 * - opens the inline Calendly calendar in the contact section, with any details the visitor
 *   already gave the chat assistant
 * - tracks a finished booking (event "book_call_scheduled")
 *
 * Any link or button with data-book="<where>" counts as a booking click, e.g.
 * <a href="#contact" data-book="header">Book a call</a>.
 */
import { CALENDLY_URL } from '../data/site'
import { track } from './analytics'

export type BookingRequest = {
  /** Where the click came from: header, hero, contact, chat… */
  source: string
  /** Free text passed to Calendly's first custom question (a1), e.g. the chat answers */
  details?: string
}

type Listener = (r: BookingRequest) => void
const listeners = new Set<Listener>()
let pending: BookingRequest | null = null

/** Ask the contact section to open the calendar. If none is on the page yet, the next one to mount opens it. */
export function requestBooking(r: BookingRequest) {
  track('book_call_click', { location: r.source })
  if (listeners.size) listeners.forEach((fn) => fn(r))
  else pending = r
}

export function onBookingRequest(fn: Listener) {
  listeners.add(fn)
  if (pending) { const r = pending; pending = null; fn(r) }
  return () => { listeners.delete(fn) }
}

/**
 * Calendly booking URL, for the inline embed (default) or a plain link. Prefill parameters:
 * https://help.calendly.com/hc/en-us/articles/226766767 (name, email, a1…a10, utm_*)
 */
export function calendlyUrl({ source, details }: BookingRequest, embed = true) {
  const url = new URL(CALENDLY_URL)
  if (embed) {
    url.searchParams.set('embed_domain', location.host)
    url.searchParams.set('embed_type', 'Inline')
  }
  url.searchParams.set('primary_color', '1574d4')
  url.searchParams.set('utm_source', 'website')
  url.searchParams.set('utm_medium', source === 'chat' ? 'chat-assistant' : 'website-cta')
  url.searchParams.set('utm_content', source)
  if (details) url.searchParams.set('a1', details)
  return url.toString()
}

export const isCalendlyEvent = (e: MessageEvent, name: string) =>
  e.origin === 'https://calendly.com' && typeof e.data === 'object' && e.data?.event === name

let wired = false

/** Wire the document-wide click tracking (data-book) and the "booking finished" event. Call once. */
export function initBookingTracking() {
  if (wired) return
  wired = true
  document.addEventListener('click', (e) => {
    const el = (e.target as Element).closest?.<HTMLElement>('[data-book]')
    if (el) requestBooking({ source: el.dataset.book || 'unknown' })
  }, true)
  window.addEventListener('message', (e) => {
    if (isCalendlyEvent(e, 'calendly.event_scheduled')) track('book_call_scheduled')
  })
}

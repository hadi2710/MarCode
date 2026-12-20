/**
 * Analytics, switched on by environment variables at build time (see .env.example):
 * - VITE_GA_ID: Google Analytics 4 measurement ID
 * - VITE_PLAUSIBLE_DOMAIN: Plausible site domain
 * With neither set, nothing is loaded and every call below does nothing.
 *
 * Google Analytics sets cookies, so it only loads after the visitor accepts them in the cookie
 * banner (choice kept in localStorage "cookie-consent"). Plausible is cookieless and needs no consent.
 */

type Params = Record<string, string | number | undefined>

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
    plausible?: ((event: string, options?: { props?: Params }) => void) & { q?: unknown[] }
  }
}

const GA_ID = import.meta.env.VITE_GA_ID?.trim()
const PLAUSIBLE_DOMAIN = import.meta.env.VITE_PLAUSIBLE_DOMAIN?.trim()

export const analyticsEnabled = Boolean(GA_ID || PLAUSIBLE_DOMAIN)
/** True when the site needs a cookie banner (Google Analytics is configured) */
export const needsConsent = Boolean(GA_ID)

export type Consent = 'granted' | 'denied'
const CONSENT_KEY = 'cookie-consent'

export function getConsent(): Consent | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY)
    return v === 'granted' || v === 'denied' ? v : null
  } catch { return null }
}

const consentListeners = new Set<() => void>()
/** Re-show the banner (footer "Cookie settings") */
export function onConsentReset(fn: () => void) { consentListeners.add(fn); return () => { consentListeners.delete(fn) } }
export function resetConsent() { consentListeners.forEach((fn) => fn()) }

/** Store the visitor's choice; accepting loads Google Analytics straight away, declining removes its cookies. */
export function setConsent(v: Consent) {
  try { localStorage.setItem(CONSENT_KEY, v) } catch { /* storage blocked: applies to this page view only */ }
  if (v === 'granted') {
    startGa()
    trackPageView(location.pathname)
  } else {
    // a visitor who withdraws consent: stop sending and clear GA's cookies for this site
    if (GA_ID) (window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`] = true
    document.cookie.split(';').map((c) => c.split('=')[0].trim()).filter((n) => n === '_ga' || n.startsWith('_ga_'))
      .forEach((n) => {
        const domains = ['', location.hostname, `.${location.hostname.split('.').slice(-2).join('.')}`]
        domains.forEach((d) => { document.cookie = `${n}=; Max-Age=0; path=/${d ? `; domain=${d}` : ''}` })
      })
  }
}

function addScript(src: string, attrs: Record<string, string> = {}) {
  const s = document.createElement('script')
  s.async = true
  s.src = src
  Object.entries(attrs).forEach(([k, v]) => s.setAttribute(k, v))
  document.head.appendChild(s)
}

let started = false
let gaStarted = false

function startGa() {
  if (!GA_ID) return
  // also re-enables sending for a visitor who declined, then accepted
  delete (window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`]
  if (gaStarted) return
  gaStarted = true
  window.dataLayer = window.dataLayer || []
  // gtag must push the arguments object itself, not an array
  window.gtag = function gtag() { window.dataLayer!.push(arguments) } // eslint-disable-line prefer-rest-params
  window.gtag('js', new Date())
  // page views are sent on each route change instead (single-page app)
  window.gtag('config', GA_ID, { send_page_view: false })
  addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`)
}

/** Load the configured analytics scripts once (Google Analytics only with consent). Page views are sent by trackPageView. */
export function initAnalytics() {
  if (started || typeof window === 'undefined') return
  started = true
  if (GA_ID && getConsent() === 'granted') startGa()
  if (PLAUSIBLE_DOMAIN) {
    // queue events until the script arrives; Plausible tracks route changes by itself
    window.plausible = window.plausible || Object.assign((...args: unknown[]) => { (window.plausible!.q = window.plausible!.q || []).push(args) }, {})
    addScript('https://plausible.io/js/script.js', { 'data-domain': PLAUSIBLE_DOMAIN, defer: '' })
  }
}

let lastPath = ''

export function trackPageView(path: string) {
  if (!GA_ID || !window.gtag || path === lastPath) return
  lastPath = path
  window.gtag('event', 'page_view', { page_path: path, page_location: location.href, page_title: document.title })
}

/** Send a custom event, e.g. track('book_call_click', { location: 'header' }). */
export function track(event: string, params: Params = {}) {
  if (!analyticsEnabled) return
  const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ''))
  window.gtag?.('event', event, clean)
  window.plausible?.(event, { props: clean })
}

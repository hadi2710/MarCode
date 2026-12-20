/**
 * Analytics, switched on by environment variables at build time (see .env.example):
 * - VITE_GA_ID: Google Analytics 4 measurement ID
 * - VITE_PLAUSIBLE_DOMAIN: Plausible site domain
 * With neither set, nothing is loaded and every call below does nothing.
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

function addScript(src: string, attrs: Record<string, string> = {}) {
  const s = document.createElement('script')
  s.async = true
  s.src = src
  Object.entries(attrs).forEach(([k, v]) => s.setAttribute(k, v))
  document.head.appendChild(s)
}

let started = false

/** Load the configured analytics scripts once. Page views are sent by trackPageView. */
export function initAnalytics() {
  if (started || typeof window === 'undefined') return
  started = true
  if (GA_ID) {
    window.dataLayer = window.dataLayer || []
    // gtag must push the arguments object itself, not an array
    window.gtag = function gtag() { window.dataLayer!.push(arguments) } // eslint-disable-line prefer-rest-params
    window.gtag('js', new Date())
    // page views are sent on each route change instead (single-page app)
    window.gtag('config', GA_ID, { send_page_view: false })
    addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`)
  }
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

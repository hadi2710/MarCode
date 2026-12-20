/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Google Analytics 4 measurement ID, e.g. G-XXXXXXXXXX. Analytics stays off when empty. */
  readonly VITE_GA_ID?: string
  /** Plausible site domain, e.g. marcodegrowth.com. Alternative to GA4; can be used alongside it. */
  readonly VITE_PLAUSIBLE_DOMAIN?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

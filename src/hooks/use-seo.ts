import { useEffect } from 'react'
import { absoluteUrl, type PageMeta } from '../data/seo'

/** Find or create a <meta>/<link> tag in <head>. */
function tag(selector: string, create: () => HTMLElement) {
  let el = document.head.querySelector<HTMLElement>(selector)
  if (!el) { el = create(); document.head.appendChild(el) }
  return el
}
const meta = (attr: 'name' | 'property', key: string, content: string) =>
  tag(`meta[${attr}="${key}"]`, () => { const m = document.createElement('meta'); m.setAttribute(attr, key); return m }).setAttribute('content', content)

/**
 * Keeps the head tags in step with the page while moving around the app.
 * The first load already has the right tags: each route is built as its own HTML file (build/seo-pages.ts).
 */
export function useSeo(page: PageMeta) {
  useEffect(() => {
    const url = absoluteUrl(page.path)
    const image = absoluteUrl(page.image)
    const shareTitle = page.shareTitle ?? page.title
    document.title = page.title
    meta('name', 'description', page.description)
    meta('property', 'og:url', url)
    meta('property', 'og:title', shareTitle)
    meta('property', 'og:description', page.description)
    meta('property', 'og:image', image)
    meta('property', 'og:image:alt', page.imageAlt)
    meta('name', 'twitter:title', shareTitle)
    meta('name', 'twitter:description', page.description)
    meta('name', 'twitter:image', image)

    const canonical = document.head.querySelector('link[rel="canonical"]')
    const robots = document.head.querySelector('meta[name="robots"]')
    if (page.noindex) {
      canonical?.remove()
      if (!robots) meta('name', 'robots', 'noindex')
    } else {
      robots?.remove()
      tag('link[rel="canonical"]', () => { const l = document.createElement('link'); l.rel = 'canonical'; return l }).setAttribute('href', url)
    }
  }, [page])
}

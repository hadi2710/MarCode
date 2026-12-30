/**
 * Per-page metadata: title, description, canonical URL, share image and structured data.
 * Used in two places, so they never drift apart:
 * - at build time (build/seo-pages.ts) to write a real HTML file per route, so link previews
 *   (LinkedIn, WhatsApp, Slack) and crawlers see the right tags without running JavaScript
 * - in the browser (hooks/use-seo.ts) to update the tags when moving between pages
 * Keep this file free of React and browser APIs: the build imports it in Node.
 */
import { caseStudies, EMAIL, faqs, homeFaqIds, services, type Faq } from './site'

export const SITE_URL = 'https://marcodegrowth.com'
export const SITE_NAME = 'MarCode Growth'
const DEFAULT_IMAGE = '/assets/og-image.jpg'

export type PageMeta = {
  /** Route path, e.g. "/" or "/services/chatbots" */
  path: string
  title: string
  description: string
  /** Title for link previews, when it should differ from the browser tab title */
  shareTitle?: string
  /** Path under public/, 1200x630 */
  image: string
  imageAlt: string
  /** FAQs shown on the page, published as FAQPage structured data (text must match the page) */
  faqs?: Faq[]
  /** Image the page opens with, preloaded so it shows sooner */
  preload?: { src: string; srcSet: string; sizes: string }
  /** Kept out of search results and the sitemap */
  noindex?: boolean
  /** Extra schema.org nodes for this page */
  schema?: Record<string, unknown>[]
}

/** Case study screenshots come in two widths (name.webp 1470px, name-960.webp) */
export const WORK_SIZES = '(min-width: 1280px) 41rem, (min-width: 1024px) 52vw, 92vw'
export const workSrcSet = (src: string) => `${src.replace(/\.webp$/, '-960.webp')} 960w, ${src} 1470w`

const byId = (ids: string[]) => ids.map((id) => faqs.find((f) => f.id === id)).filter((f): f is Faq => !!f)

export const homeMeta: PageMeta = {
  path: '/',
  title: 'MarCode Growth | AI chatbots, AI agents and automation',
  description:
    'MarCode Growth builds AI chatbots, AI agents and workflow automations that reply to every enquiry in seconds, qualify leads and book meetings for you.',
  shareTitle: 'MarCode Growth | Your next hire isn’t a person',
  image: DEFAULT_IMAGE,
  imageAlt: 'MarCode Growth logo',
  faqs: byId(homeFaqIds),
}

export const serviceMetas: PageMeta[] = services.map((s) => ({
  path: `/services/${s.id}`,
  title: `${s.title} | MarCode Growth`,
  description: s.description,
  shareTitle: `${s.title}: ${s.summary}`,
  image: `/assets/og/${s.id}.jpg`,
  imageAlt: `${s.title} by MarCode Growth: ${s.summary}`,
  faqs: byId(s.relatedFaqIds),
  schema: [{
    '@type': 'Service',
    name: s.title,
    description: s.description,
    url: `${SITE_URL}/services/${s.id}`,
    provider: { '@id': `${SITE_URL}/#organization` },
  }],
}))

export const privacyMeta: PageMeta = {
  path: '/privacy',
  title: 'Privacy policy | MarCode Growth',
  description: 'How MarCode Growth handles information from this website, the chat assistant, call bookings and email.',
  image: DEFAULT_IMAGE,
  imageAlt: 'MarCode Growth logo',
}

export const termsMeta: PageMeta = {
  path: '/terms',
  title: 'Terms of use | MarCode Growth',
  description: 'The terms for using the MarCode Growth website, its content, chat assistant and call booking.',
  image: DEFAULT_IMAGE,
  imageAlt: 'MarCode Growth logo',
}

export const thankYouMeta: PageMeta = {
  path: '/thank-you',
  title: 'Call booked | MarCode Growth',
  description: 'Your strategy call with MarCode Growth is booked. Here’s what happens next.',
  image: DEFAULT_IMAGE,
  imageAlt: 'MarCode Growth logo',
  noindex: true,
}

export const caseStudiesMeta: PageMeta = {
  path: '/case-studies',
  title: 'Case studies | MarCode Growth',
  description: 'Client work by the MarCode Growth team: websites, technical SEO and content for transport, removals and HealthTech businesses.',
  shareTitle: 'Case studies: Real work for real businesses',
  image: '/assets/og/case-studies.jpg',
  imageAlt: 'Case studies by MarCode Growth: Real work for real businesses.',
  preload: caseStudies[0]?.image ? { src: caseStudies[0].image, srcSet: workSrcSet(caseStudies[0].image), sizes: WORK_SIZES } : undefined,
}

export const notFoundMeta: PageMeta = {
  path: '/404',
  title: 'Page not found | MarCode Growth',
  description: 'This page doesn’t exist. Head back to the MarCode Growth home page or book a free strategy call.',
  image: DEFAULT_IMAGE,
  imageAlt: 'MarCode Growth logo',
  noindex: true,
}

/** Every real route, in sitemap order (noindex ones are built but left out of the sitemap) */
export const pages: PageMeta[] = [homeMeta, ...serviceMetas, caseStudiesMeta, privacyMeta, termsMeta, thankYouMeta]

export const metaForService = (id: string) => serviceMetas.find((m) => m.path === `/services/${id}`)

export const absoluteUrl = (path: string) => SITE_URL + (path === '/' ? '/' : path)

/** schema.org JSON-LD for a page */
export function structuredData(meta: PageMeta) {
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/favicon-512.png`,
      email: EMAIL,
      description: 'AI chatbots, AI agents and workflow automations that reply to every enquiry in seconds, qualify leads and book meetings.',
    },
    ...(meta.schema ?? []),
  ]
  if (meta.faqs?.length) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: meta.faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    })
  }
  return { '@context': 'https://schema.org', '@graph': graph }
}

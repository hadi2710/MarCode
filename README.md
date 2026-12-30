# MarCode Growth

Marketing site for MarCode Growth (AI chatbots, AI agents, workflow automation and growth systems). The design follows `hadi code.html`: a minimal black and white look with logo-blue accents and large rounded black panels.

## Run

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
```

The static site is generated in `dist/`. Every route is written as its own HTML file with that page's title, description, canonical URL, share image and structured data (`services/chatbots.html` and `services/chatbots/index.html`, `privacy.html`, …), plus `404.html` and `sitemap.xml`. No SPA fallback rule is needed: unknown paths should get the host's `404.html`, which shows the site's "page not found" page.

## Settings

Copy `.env.example` to `.env.local` (or set the same variables in the host's build settings):

- `VITE_GA_ID`: Google Analytics 4 measurement ID. Turns on page views and the `book_call_click` / `book_call_scheduled` events.
- `VITE_PLAUSIBLE_DOMAIN`: Plausible instead of (or as well as) GA4.

With neither set, no analytics script loads. The privacy policy's analytics section follows these settings.

## Booking

"Book a call" buttons (anything with `data-book="<where>"`) and the chat assistant open the Calendly calendar inline in the contact section. The chat passes the visitor's answers to Calendly as the answer to the first custom question (`a1`), so add a question such as "Anything we should know before the call?" as the **first** question on the Calendly event type.

## Stack

- React 19 + TypeScript + Vite, React Router
- Lenis smooth scrolling
- Self-hosted fonts (Barlow Condensed, Instrument Serif, Inter Tight, Montserrat)
- Plain CSS in `src/App.css` (design tokens in `src/index.css`)

## Structure

- `src/pages/Home.tsx`: hero with animated chat demo, service cards, before/after, stats, founders, FAQ, contact
- `src/pages/ServicePage.tsx`: one page per service (`/services/chatbots`, `/automation`, `/agents`, `/growth`)
- `src/components/ChatBot.tsx`: scripted chat assistant (no server or API key)
- `src/components/Cursor.tsx`, `ChatDemo.tsx`, `Stats.tsx`: interactive pieces
- `src/hooks/use-page-motion.ts`: scroll reveals, card expansion, smooth anchor links
- `src/lib/scroll-motion.ts`: GSAP and Lenis motion (heading reveals, dealt cards, pinned enquiry scene, hero depth). The pinned scene must be set up first, or everything below it animates off-screen
- `src/hooks/use-tilt.ts`: 3D card tilt toward the pointer
- `vercel.json`: caching and security headers for Vercel. Pushing to `main` deploys the site
- `src/data/site.ts`: all copy (services, founders, FAQs, stats), plus the Calendly URL, email and the privacy-policy placeholders (`LEGAL`)
- `src/data/seo.ts`: per-page titles, descriptions, share images and structured data (used by the build and in the browser)
- `build/seo-pages.ts`: Vite plugin that writes the per-route HTML files and `sitemap.xml`
- `src/lib/analytics.ts`, `src/lib/booking.ts`: analytics and the Calendly booking flow
- `src/pages/Privacy.tsx`, `src/pages/NotFound.tsx`: privacy policy and 404 page
- `scripts/og-images.ts`: redraws the share images in `public/assets/og/` (services and case studies; `node scripts/og-images.ts case-studies` redraws just one)
- `brand/`: full-size logo files (not deployed)

See `TODO.md` for open items.

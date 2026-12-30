import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import type { Plugin } from 'vite'
import { absoluteUrl, homeMeta, notFoundMeta, pages, SITE_NAME, structuredData, type PageMeta } from '../src/data/seo'

const START = '<!-- seo:start -->'
const END = '<!-- seo:end -->'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** The <head> tags that change per page */
export function renderSeoHead(meta: PageMeta) {
  const url = absoluteUrl(meta.path)
  const image = absoluteUrl(meta.image)
  const shareTitle = meta.shareTitle ?? meta.title
  const json = JSON.stringify(structuredData(meta), null, 2).replace(/</g, '\\u003c')
  return [
    START,
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    meta.noindex ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${url}" />`,
    '<meta property="og:type" content="website" />',
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${esc(shareTitle)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:image" content="${image}" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    `<meta property="og:image:alt" content="${esc(meta.imageAlt)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${esc(shareTitle)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    ...(meta.preload ? [`<link rel="preload" as="image" href="${meta.preload.src}" imagesrcset="${meta.preload.srcSet}" imagesizes="${esc(meta.preload.sizes)}" fetchpriority="high" />`] : []),
    `<script type="application/ld+json">\n${json}\n</script>`,
    END,
  ].join('\n    ')
}

function withHead(html: string, meta: PageMeta) {
  const a = html.indexOf(START)
  const b = html.indexOf(END)
  if (a < 0 || b < 0) throw new Error(`index.html is missing the ${START} / ${END} markers`)
  return html.slice(0, a) + renderSeoHead(meta) + html.slice(b + END.length)
}

function sitemap() {
  const urls = pages.filter((p) => !p.noindex).map((p) => `  <url><loc>${absoluteUrl(p.path)}</loc></url>`)
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
}

/**
 * Fills the SEO block in index.html (dev and build), then after the build writes one HTML file
 * per route (services/chatbots.html and services/chatbots/index.html, privacy…, 404.html) with that page's tags,
 * plus sitemap.xml. The app itself is unchanged: every file boots the same React bundle.
 */
export function seoPages(): Plugin {
  let outDir = 'dist'
  return {
    name: 'marcode-seo-pages',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir)
    },
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => withHead(html, homeMeta),
    },
    async closeBundle() {
      const shell = await readFile(path.join(outDir, 'index.html'), 'utf8')
      for (const meta of pages) {
        if (meta.path === '/') continue
        // both forms, so /services/chatbots is served directly whichever one the host looks for
        // (services/chatbots.html or services/chatbots/index.html), without a trailing-slash redirect
        const file = path.join(outDir, meta.path)
        const html = withHead(shell, meta)
        await mkdir(file, { recursive: true })
        await writeFile(path.join(file, 'index.html'), html)
        await writeFile(`${file}.html`, html)
      }
      await writeFile(path.join(outDir, '404.html'), withHead(shell, notFoundMeta))
      await writeFile(path.join(outDir, 'sitemap.xml'), sitemap())
      // Finder's folder files get copied along with public/: keep them off the website
      for (const f of await readdir(outDir, { recursive: true })) {
        if (path.basename(f) === '.DS_Store') await rm(path.join(outDir, f))
      }
    },
  }
}

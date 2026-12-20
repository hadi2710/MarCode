/**
 * Draws the 1200x630 share images into public/assets/og/<id>.jpg: one per service page and one
 * for the case studies page, using the site's own fonts, logo and copy (src/data/site.ts).
 *
 * Run again after changing a service title or summary:
 *   npm i --no-save playwright && npx playwright install chromium
 *   node scripts/og-images.ts                  (all images)
 *   node scripts/og-images.ts case-studies     (only the ones named)
 * With Google Chrome installed, PW_CHANNEL=chrome uses it instead of downloading Chromium.
 */
import { mkdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { caseStudies, services } from '../src/data/site.ts'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pub = (p: string) => path.join(root, 'public', p)
const dataUrl = async (file: string, type: string) => `data:${type};base64,${(await readFile(pub(file))).toString('base64')}`

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

/** Same split as the service page headline: at the first sentence break, else at the first comma. */
function split(text: string): [string, string] {
  for (const sep of ['. ', ', ']) {
    const i = text.indexOf(sep)
    if (i > 0) return [text.slice(0, i + 1), text.slice(i + 2)]
  }
  return [text, '']
}

const fonts = {
  barlow: await dataUrl('fonts/barlow-condensed-700.woff2', 'font/woff2'),
  serif: await dataUrl('fonts/instrument-serif-italic.woff2', 'font/woff2'),
  inter: await dataUrl('fonts/inter-tight-var.woff2', 'font/woff2'),
  montserrat: await dataUrl('fonts/montserrat-wordmark.woff2', 'font/woff2'),
}
const mark = await dataUrl('assets/mark.webp', 'image/webp')

/** label: small line above the title; a / b: plain and italic-accent halves of the line below it */
const page = (label: string, title: string, a: string, b: string) => {
  return `<!doctype html><html><head><style>
@font-face { font-family: Barlow; font-weight: 700; src: url(${fonts.barlow}); }
@font-face { font-family: Serif; font-style: italic; src: url(${fonts.serif}); }
@font-face { font-family: Inter; font-weight: 400 700; src: url(${fonts.inter}); }
@font-face { font-family: Montserrat; font-weight: 500 700; src: url(${fonts.montserrat}); }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; overflow: hidden; background: #05070d; color: #fff; font-family: Inter; position: relative; }
.glow { position: absolute; left: 50%; bottom: -420px; width: 1300px; height: 640px; transform: translateX(-50%); background: radial-gradient(closest-side, rgba(21,116,212,.55), rgba(21,116,212,0)); }
.wrap { position: absolute; inset: 64px 72px; display: flex; flex-direction: column; }
.brand { display: flex; align-items: center; gap: 16px; }
.brand img { height: 58px; }
.wm { font-family: Montserrat; font-weight: 700; font-size: 30px; line-height: 1; letter-spacing: .01em; }
.wm span { color: #1887e5; }
.tag { display: block; font-family: Montserrat; font-weight: 500; font-size: 16px; color: #1887e5; letter-spacing: .12em; margin-top: 4px; }
.label { margin-top: auto; display: flex; align-items: center; gap: 12px; font-size: 22px; color: #9aa4b5; }
.label::before { content: ""; width: 10px; height: 10px; border-radius: 50%; background: #1887e5; }
h1 { margin-top: 14px; font-family: Barlow; font-size: 112px; line-height: .92; letter-spacing: -.01em; }
p { margin-top: 18px; font-size: 44px; line-height: 1.12; max-width: 1000px; }
p .acc { font-family: Serif; font-style: italic; color: #1887e5; font-size: 50px; }
.url { position: absolute; right: 0; top: 18px; font-size: 20px; color: #9aa4b5; }
</style></head><body><div class="glow"></div><div class="wrap">
<div class="brand"><img src="${mark}" alt=""><div><span class="wm">MAR<span>CODE</span></span><span class="tag">GROWTH</span></div></div>
<span class="url">marcodegrowth.com</span>
<span class="label">${esc(label)}</span>
<h1>${esc(title)}</h1>
<p>${esc(a)}${b ? ` <span class="acc">${esc(b)}</span>` : ''}</p>
</div></body></html>`
}

const images = [
  ...services.map((s, i) => ({ id: s.id, html: page(`Service ${String(i + 1).padStart(2, '0')}`, s.title, ...split(s.summary)) })),
  // same headline as the Results section on the home page
  { id: 'case-studies', html: page(`Our work · ${caseStudies.length} client projects`, 'Case studies', 'Real work for', 'real businesses.') },
]
const only = process.argv.slice(2)
const todo = only.length ? images.filter((im) => only.includes(im.id)) : images
if (only.length && todo.length !== only.length) throw new Error(`Unknown image id. Known: ${images.map((im) => im.id).join(', ')}`)

await mkdir(pub('assets/og'), { recursive: true })
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined })
const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } })
for (const { id, html } of todo) {
  await tab.setContent(html)
  await tab.evaluate(() => document.fonts.ready)
  const out = pub(`assets/og/${id}.jpg`)
  await tab.screenshot({ path: out, type: 'jpeg', quality: 86 })
  console.log('wrote', path.relative(root, out))
}
await browser.close()

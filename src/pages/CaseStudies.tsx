import { Btn, Label } from '../components/ui'
import { caseStudiesMeta } from '../data/seo'
import { ADD_RESULT, caseStudies, type CaseStudy } from '../data/site'
import { useSeo } from '../hooks/use-seo'

const host = (url: string) => new URL(url).hostname.replace(/^www\./, '')

function Study({ s, i }: { s: CaseStudy; i: number }) {
  return (
    <article className="cs-item" aria-labelledby={`cs-${s.id}`}>
      <figure className="cs-shot">
        {s.image ? (
          <>
            <div className="cs-browser" aria-hidden="true"><span /><span /><span />{s.url && <em>{host(s.url)}</em>}</div>
            <img src={s.image} alt={s.imageAlt ?? ''} width={1470} height={801} loading={i === 0 ? 'eager' : 'lazy'} />
          </>
        ) : (
          <div className="cs-shot-empty">
            <b>{s.client}</b>
            <span>{s.industry}</span>
          </div>
        )}
      </figure>
      <div className="cs-body">
        <p className="cs-meta">{s.industry} · {s.period}</p>
        <h2 id={`cs-${s.id}`}>{s.client}</h2>
        <ul className="cs-tags" aria-label="Services">
          {s.services.map((t) => <li key={t}>{t}</li>)}
        </ul>
        <h3>The challenge</h3>
        <p>{s.problem}</p>
        <h3>What we delivered</h3>
        <ul className="cs-list">
          {s.built.map((b) => <li key={b}>{b}</li>)}
        </ul>
        {s.outcome !== ADD_RESULT ? (
          <p className="cs-outcome"><b>Outcome</b>{s.outcome}</p>
        ) : import.meta.env.DEV && (
          // Only while developing: a reminder of the numbers still missing. Never shown on the live site.
          <div className="cs-outcome cs-todo">
            <b>{ADD_RESULT}</b>
            {s.resultTodo && <ul>{s.resultTodo.map((t) => <li key={t}>{t}</li>)}</ul>}
          </div>
        )}
        {s.url && (
          <a className="cs-link" href={s.url} target="_blank" rel="noopener">
            See the live site: {host(s.url)} <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>
    </article>
  )
}

export default function CaseStudies() {
  useSeo(caseStudiesMeta)
  return (
    <section className="block page-simple case-studies" aria-labelledby="cs-title">
      <div className="container">
        <div className="section-head">
          <Label>Our work</Label>
          <h1 id="cs-title" className="split">Case <span className="acc">studies</span></h1>
          <p>Real projects for real businesses: what was in the way, and what we built to fix it.</p>
        </div>
        <div className="cs-grid">
          {caseStudies.map((s, i) => <Study key={s.id} s={s} i={i} />)}
        </div>
        <div className="cs-cta">
          <h2>Want results like these for your business?</h2>
          <Btn variant="accent" href="/#contact" data-book="case-studies">Book a free strategy call</Btn>
        </div>
      </div>
    </section>
  )
}

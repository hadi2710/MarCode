import { Link } from 'react-router'
import { Btn, Label } from '../components/ui'
import { notFoundMeta } from '../data/seo'
import { services } from '../data/site'
import { useSeo } from '../hooks/use-seo'

export default function NotFound() {
  useSeo(notFoundMeta)
  return (
    <section className="block page-simple not-found" aria-labelledby="nf-title">
      <div className="container">
        <div className="section-head">
          <Label>Error 404</Label>
          <h1 id="nf-title" className="split">This page <span className="acc">doesn’t exist.</span></h1>
          <p>The link may be old, or the address may have a typo. Here’s where you can go instead.</p>
          <div className="hero-actions">
            <Btn variant="primary" to="/">Back to the home page</Btn>
            <Btn variant="outline" href="/#contact" data-book="404">Book a strategy call</Btn>
          </div>
        </div>
        <nav className="nf-links" aria-label="Services">
          <h2>Our services</h2>
          <ul>
            {services.map((s) => <li key={s.id}><Link to={`/services/${s.id}`}>{s.title}</Link></li>)}
          </ul>
        </nav>
      </div>
    </section>
  )
}

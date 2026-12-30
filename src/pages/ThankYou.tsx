import { Link } from 'react-router'
import { Btn, Label } from '../components/ui'
import { thankYouMeta } from '../data/seo'
import { caseStudies, EMAIL } from '../data/site'
import { useSeo } from '../hooks/use-seo'

/** Shown after a call is booked in Calendly (see BookingRedirect in App.tsx). Kept out of search results. */
export default function ThankYou() {
  useSeo(thankYouMeta)
  return (
    <section className="block page-simple thanks" aria-labelledby="ty-title">
      <div className="container">
        <div className="section-head">
          <svg className="ty-tick" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" /><path d="M20 33.5 28.5 42 45 24" /></svg>
          <Label>Call booked</Label>
          <h1 id="ty-title" className="split">Thank you, <span className="acc">you’re booked in.</span></h1>
          <p>Calendly has emailed you a confirmation with the date, time and video call link. Add it to your calendar so it doesn’t slip.</p>
        </div>

        <ol className="ty-steps">
          <li><strong>Before the call</strong><span>We read your answers and look at how enquiries reach you today, so we don’t spend the call on basics.</span></li>
          <li><strong>On the call</strong><span>30 minutes. We map where leads slip through and where an agent or automation would save the most time.</span></li>
          <li><strong>After the call</strong><span>You get a clear plan you can use, whether or not you work with us.</span></li>
        </ol>

        <p className="ty-note">Need to change the time? Use the link in your confirmation email, or write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>

        <div className="hero-actions">
          <Btn variant="primary" to="/case-studies">See our work</Btn>
          <Btn variant="outline" to="/">Back to the home page</Btn>
        </div>
        {caseStudies.length > 0 && (
          <p className="ty-note">Meanwhile, see what we built for <Link to={`/case-studies#cs-${caseStudies[0].id}`}>{caseStudies[0].client}</Link>.</p>
        )}
      </div>
    </section>
  )
}

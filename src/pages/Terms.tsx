import { Link } from 'react-router'
import { Label } from '../components/ui'
import { termsMeta } from '../data/seo'
import { EMAIL, LEGAL } from '../data/site'
import { useSeo } from '../hooks/use-seo'

/**
 * Website terms of use: plain language, covering the site only. Client work is governed by each
 * project's own proposal or agreement. Company details come from LEGAL (src/data/site.ts); empty ones
 * are left out. Have it checked before relying on it.
 */
export default function Terms() {
  useSeo(termsMeta)
  const mail = <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
  const name = LEGAL.companyName || 'MarCode Growth'
  return (
    <article className="block page-simple legal" aria-labelledby="terms-title">
      <div className="container">
        <div className="section-head">
          <Label>Legal</Label>
          <h1 id="terms-title" className="split">Terms <span className="acc">of use</span></h1>
          <p>Last updated: {LEGAL.termsUpdated}</p>
        </div>

        <div className="legal-body">
          <p>
            These terms cover your use of this website, run by {name}{LEGAL.address ? `, ${LEGAL.address}` : ''} (“MarCode Growth”, “we”).
            By using the site you agree to them. If you don’t agree, please don’t use the site.
          </p>

          <h2>What the site is for</h2>
          <p>
            The site describes our services and lets you contact us or book a call. Its content, including the chat assistant’s
            answers, is general information. It isn’t professional advice for your business, and it isn’t an offer to provide
            services on particular terms.
          </p>

          <h2>Working with us</h2>
          <p>
            Booking a call doesn’t commit you or us to anything. If we work together, the scope, price and terms are set out in a
            written proposal or agreement for that project, and those terms apply to the work instead of these.
          </p>

          <h2>Case studies and results</h2>
          <p>
            Case studies describe past work for real clients. Every business is different, so they show what we have done, not a
            promise of the same outcome for yours.
          </p>

          <h2>Using the content</h2>
          <p>
            The text, design, graphics and logos on this site belong to MarCode Growth or are used with permission. You’re welcome
            to view, share links to and print pages for your own reference. Please don’t copy, republish or sell the content
            without our written permission. Client names and logos belong to their owners.
          </p>

          <h2>Acceptable use</h2>
          <p>Please don’t misuse the site, for example by:</p>
          <ul>
            <li>trying to break, overload or get unauthorised access to it or the systems behind it</li>
            <li>using automated tools to copy large parts of it</li>
            <li>using it to send spam or anything unlawful</li>
          </ul>

          <h2>Other websites</h2>
          <p>
            The site links to, and embeds, services run by others, such as Calendly for booking calls. Their own terms and
            privacy policies apply when you use them, and we aren’t responsible for their content.
          </p>

          <h2>Availability and accuracy</h2>
          <p>
            We work to keep the site accurate and available, but we can’t promise it will always be up to date, error-free or
            uninterrupted. We may change or remove pages at any time.
          </p>

          <h2>Our responsibility to you</h2>
          <p>
            The site is provided free of charge. As far as the law allows, we aren’t liable for any loss that comes from using it
            or relying on its content. Nothing in these terms limits liability that can’t be limited by law, such as for fraud or
            for death or personal injury caused by negligence.
          </p>

          <h2>Your information</h2>
          <p>How we handle information you give us through the site is explained in our <Link to="/privacy">privacy policy</Link>.</p>

          {LEGAL.jurisdiction && (
            <>
              <h2>Governing law</h2>
              <p>These terms are governed by the laws of {LEGAL.jurisdiction}, and its courts deal with any dispute about them.</p>
            </>
          )}

          <h2>Changes</h2>
          <p>We may update these terms. The date at the top shows when they last changed; using the site after that means you accept them.</p>

          <h2>Contact</h2>
          <p>Questions about these terms? Email {mail}.</p>

          <p className="legal-back"><Link to="/">Back to the home page</Link></p>
        </div>
      </div>
    </article>
  )
}

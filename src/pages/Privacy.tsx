import { Link } from 'react-router'
import { Label } from '../components/ui'
import { privacyMeta } from '../data/seo'
import { EMAIL, LEGAL } from '../data/site'
import { useSeo } from '../hooks/use-seo'

const GA = Boolean(import.meta.env.VITE_GA_ID?.trim())
const PLAUSIBLE = Boolean(import.meta.env.VITE_PLAUSIBLE_DOMAIN?.trim())

/**
 * Plain-language privacy policy describing what this website actually does.
 * The analytics section follows the build settings (VITE_GA_ID / VITE_PLAUSIBLE_DOMAIN).
 * Company details come from LEGAL (src/data/site.ts); empty ones are left out. Have it checked before relying on it.
 */
export default function Privacy() {
  useSeo(privacyMeta)
  const mail = <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
  const company = LEGAL.companyName ? `${LEGAL.companyName} (“MarCode Growth”, “we”)` : 'MarCode Growth (“we”)'
  const host = LEGAL.host ? `our hosting provider, ${LEGAL.host},` : 'our hosting provider'
  return (
    <article className="block page-simple legal" aria-labelledby="privacy-title">
      <div className="container">
        <div className="section-head">
          <Label>Legal</Label>
          <h1 id="privacy-title" className="split">Privacy <span className="acc">policy</span></h1>
          <p>Last updated: {LEGAL.updated}</p>
        </div>

        <div className="legal-body">
          <p>
            This policy explains what information {company} collects through this website,
            why, and what you can ask us to do with it. We keep it short and only describe what the site really does.
          </p>

          <h2>Who we are</h2>
          <p>
            {LEGAL.companyName || 'MarCode Growth'}{LEGAL.address ? `, ${LEGAL.address}` : ''} is responsible for the information
            described here. For anything about your data, email {mail}.
          </p>

          <h2>What we collect, and why</h2>
          <h3>When you browse the site</h3>
          <p>
            Like any website, {host} records basic technical information when your browser requests a page, such as
            your IP address, browser type and the page requested. This is used to deliver the site and keep it secure.
            Our fonts are served from our own domain, so loading the site does not contact Google Fonts.
          </p>

          <h3>The chat assistant</h3>
          <p>
            The assistant in the corner of the site is scripted and runs entirely in your browser. What you pick in it is not sent to
            us or to an AI service. The site stores two small flags in your browser’s session storage so the welcome message isn’t
            shown twice; they are deleted when you close the tab.
          </p>
          <p>
            If you choose to book a call from the chat, your answers (type of business, enquiries per week and main channel) are
            filled into the booking form so we can prepare. You can change or delete them before you confirm.
          </p>

          <h3>Booking a call</h3>
          <p>
            Bookings are handled by Calendly, shown inside our page. When you book, Calendly collects your name, email and any
            answers you give, and shares them with us so we can hold the call. Calendly may also set its own cookies inside the calendar. Calendly’s own handling is described in
            its <a href="https://calendly.com/privacy" target="_blank" rel="noopener">privacy notice</a>.
          </p>

          <h3>Email</h3>
          <p>If you email us, we keep the conversation so we can reply and follow up on your enquiry.</p>

          <h3>Analytics</h3>
          {GA || PLAUSIBLE ? (
            <>
              <p>
                We measure how the site is used, such as which pages are visited and how often the “Book a call” buttons are
                clicked, so we can improve it. We don’t use this to identify you.
              </p>
              <ul>
                {GA && <li>Google Analytics, run by Google, which sets cookies to tell visits apart. It only loads if you accept cookies in the banner, and we remember your choice in your browser’s local storage. You can change it any time with “Cookie settings” at the bottom of every page. See <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">how Google uses this data</a>.</li>}
                {PLAUSIBLE && <li>Plausible Analytics, which doesn’t use cookies or collect personal data. See <a href="https://plausible.io/data-policy" target="_blank" rel="noopener">Plausible’s data policy</a>.</li>}
              </ul>
            </>
          ) : (
            <p>We don’t currently use analytics or advertising cookies on this site.</p>
          )}

          <h2>Why we’re allowed to use it</h2>
          <p>
            We use your details to answer the enquiry or booking you started (taking steps you asked for before any agreement),
            and to run and secure the site and follow up on enquiries (our legitimate interest in running the business).
            {GA && ' Analytics cookies are only used with your consent.'}
          </p>

          <h2>Sharing</h2>
          <p>
            We don’t sell your information. We only share it with the services named above, which process it for us, or when
            the law requires it.
          </p>

          <h2>Where it’s stored</h2>
          <p>
            Some of these services, such as Calendly, are based in the United States, so your details may be processed there.
            They protect information sent from the UK and EU with the safeguards the law requires, such as standard
            contractual clauses.
          </p>

          <h2>How long we keep it</h2>
          <p>
            We keep enquiry and booking details for as long as we are talking with you, and for a reasonable period afterwards in
            case you come back to us, unless you ask us to delete them sooner.
          </p>

          <h2>Your choices</h2>
          <p>
            You can ask us what information we hold about you, ask us to correct or delete it, or object to how we use it. Email {mail} and
            we’ll reply within one month. You can also block or clear cookies and site storage in your browser settings.
          </p>
          <p>
            If you’re unhappy with how we’ve handled your information, please tell us first so we can put it right. You can also
            complain to your data protection authority: in the UK that’s the <a href="https://ico.org.uk/make-a-complaint/" target="_blank" rel="noopener">Information Commissioner’s Office</a>.
          </p>

          <h2>Children</h2>
          <p>This site is for businesses and isn’t aimed at children. We don’t knowingly collect information from anyone under 16.</p>

          <h2>Changes</h2>
          <p>If we change how we handle information, we’ll update this page and the date at the top.</p>

          <p className="legal-back"><Link to="/">Back to the home page</Link></p>
        </div>
      </div>
    </article>
  )
}

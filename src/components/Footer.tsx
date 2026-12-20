import { Link, useLocation } from 'react-router'
import { Brand } from './ui'
import { needsConsent, resetConsent } from '../lib/analytics'

export default function Footer() {
  const isHome = useLocation().pathname === '/'
  return (
    <footer>
      <div className="container footer-inner">
        <Brand href={isHome ? '#top' : '/'} />
        <div className="footer-end">
          <nav className="footer-links" aria-label="Legal">
            <Link className="footer-link" to="/privacy">Privacy</Link>
            <Link className="footer-link" to="/terms">Terms</Link>
            {needsConsent && <button type="button" className="footer-link" onClick={resetConsent}>Cookie settings</button>}
          </nav>
          <p className="copyright">© {new Date().getFullYear()} MarCode Growth. All rights reserved.</p>
          {/* TODO: company LinkedIn icon is hidden until the real company page URL is known.
              Add: <a className="footer-li" href="https://www.linkedin.com/company/…" target="_blank" rel="noopener" aria-label="MarCode Growth on LinkedIn"><LinkedInIcon /></a> */}
        </div>
      </div>
    </footer>
  )
}

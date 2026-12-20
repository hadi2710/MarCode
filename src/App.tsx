import { useEffect } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router'
import Header from './components/Header'
import Footer from './components/Footer'
import ChatBot from './components/ChatBot'
import CookieBanner from './components/CookieBanner'
import Cursor from './components/Cursor'
import Home from './pages/Home'
import ServicePage from './pages/ServicePage'
import Privacy from './pages/Privacy'
import CaseStudies from './pages/CaseStudies'
import NotFound from './pages/NotFound'
import Terms from './pages/Terms'
import ThankYou from './pages/ThankYou'
import { trackPageView } from './lib/analytics'
import { isCalendlyEvent } from './lib/booking'
import { usePageMotion } from './hooks/use-page-motion'
import './App.css'

/** After a call is booked in the Calendly calendar, show the thank-you page (a moment later, so Calendly's own tick is seen). */
function useBookingRedirect() {
  const navigate = useNavigate()
  useEffect(() => {
    let t = 0
    const onMessage = (e: MessageEvent) => {
      if (!isCalendlyEvent(e, 'calendly.event_scheduled')) return
      clearTimeout(t)
      t = window.setTimeout(() => { navigate('/thank-you'); window.scrollTo(0, 0) }, 1200)
    }
    window.addEventListener('message', onMessage)
    return () => { clearTimeout(t); window.removeEventListener('message', onMessage) }
  }, [navigate])
}

export default function App() {
  usePageMotion()
  useBookingRedirect()
  const { pathname } = useLocation()
  // after the page has set its title
  useEffect(() => { const t = setTimeout(() => trackPageView(pathname), 0); return () => clearTimeout(t) }, [pathname])
  return (
    <>
      <Cursor />
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/services/:id" element={<ServicePage />} />
          <Route path="/case-studies" element={<CaseStudies />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/thank-you" element={<ThankYou />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <ChatBot />
      <Footer />
      <CookieBanner />
    </>
  )
}

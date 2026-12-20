import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router'
import Header from './components/Header'
import Footer from './components/Footer'
import ChatBot from './components/ChatBot'
import Cursor from './components/Cursor'
import Home from './pages/Home'
import ServicePage from './pages/ServicePage'
import Privacy from './pages/Privacy'
import CaseStudies from './pages/CaseStudies'
import NotFound from './pages/NotFound'
import { trackPageView } from './lib/analytics'
import { usePageMotion } from './hooks/use-page-motion'
import './App.css'

export default function App() {
  usePageMotion()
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
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <ChatBot />
      <Footer />
    </>
  )
}

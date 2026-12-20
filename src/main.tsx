import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.tsx'
import { initAnalytics } from './lib/analytics'
import { initBookingTracking } from './lib/booking'

// Each route is also built as a file (privacy.html, services/chatbots/index.html). If a host shows
// that file name or a trailing slash in the address, tidy it to the canonical form before routing.
const cleanPath = location.pathname.replace(/\/index\.html$|\.html$/, '').replace(/(.)\/$/, '$1') || '/'
if (cleanPath !== location.pathname) history.replaceState(history.state, '', cleanPath + location.search + location.hash)

initAnalytics()
initBookingTracking()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)

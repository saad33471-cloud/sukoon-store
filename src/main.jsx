// Entry point: React starts here and draws <App /> into the <div id="root"> in index.html.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/tokens.css'
import './styles/base.css'
import './styles/pages.css'
import './styles/checkout.css'
import './components/Button.css' // shared .btn classes are also used by Pagination links
import App from './App.jsx'
import { BasketProvider } from './state/BasketContext.jsx'
import { CheckoutProvider } from './state/CheckoutContext.jsx'
import { StudyProvider } from './study/StudyProvider.jsx'
import './study/study.css'
import './design/conventional.css'
import { DesignProvider } from './design/DesignProvider.jsx'
import { GestureProvider } from './gestures/GestureProvider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* BrowserRouter lets us have real page addresses like /basket and /checkout */}
    <BrowserRouter>
      {/* BasketProvider makes the basket available to every page */}
      <BasketProvider>
        {/* CheckoutProvider remembers address, delivery and payment choices across the checkout steps */}
        <CheckoutProvider>
          {/* StudyProvider runs usability-study sessions (/study); it records nothing outside a task */}
          <StudyProvider>
            {/* DesignProvider switches between the low-load store and the conventional baseline */}
            <DesignProvider>
              {/* GestureProvider: swipe right to go back, and the one-time gesture hints */}
              <GestureProvider>
                <App />
              </GestureProvider>
            </DesignProvider>
          </StudyProvider>
        </CheckoutProvider>
      </BasketProvider>
    </BrowserRouter>
  </StrictMode>,
)

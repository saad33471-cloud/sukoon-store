// Conventional-only extras that sit on top of every store page:
//   ToastHost    - "Added to basket" message that vanishes after 3 seconds
//   ArrivalPopup - "Get our app" pop-up, 1.5 s after arriving, closed with a small ×
//   CookieBar    - cookie consent bar fixed to the bottom
//   ChatBubble   - chat bubble that opens by itself after 15 seconds
// Each reports when it appears and is closed, so the study log shows the interruption.
import { useEffect, useState } from 'react'
import { useDesign, useFeature } from './designStore.js'
import { onToast } from './toast.js'
import { track } from '../study/track.js'

function ToastHost() {
  const [message, setMessage] = useState(null)
  useEffect(() => {
    let timer
    const off = onToast((text) => {
      setMessage(text)
      clearTimeout(timer)
      timer = setTimeout(() => setMessage(null), 3000)
    })
    return () => {
      off()
      clearTimeout(timer)
    }
  }, [])
  return (
    <div className="conv-toast-area" role="status">
      {message && <div className="conv-toast">{message}</div>}
    </div>
  )
}

function ArrivalPopup() {
  const { isDismissed, dismiss, visitKey } = useDesign()
  const [shownFor, setShownFor] = useState(null)
  const closed = isDismissed('arrival')

  useEffect(() => {
    if (closed) return undefined
    const timer = setTimeout(() => {
      setShownFor(visitKey)
      track('popup_shown', { popup: 'arrival' })
    }, 1500)
    return () => clearTimeout(timer)
  }, [closed, visitKey])

  if (closed || shownFor !== visitKey) return null

  function close(how) {
    track('popup_closed', { popup: 'arrival', how })
    dismiss('arrival')
  }

  return (
    <div className="conv-overlay">
      <div className="conv-popup" role="dialog" aria-label="Special offer">
        <button type="button" className="conv-popup__close" aria-label="Close" onClick={() => close('x')}>×</button>
        <p className="conv-popup__badge">LIMITED OFFER</p>
        <h2>Get 10% OFF your first order on our app!</h2>
        <p>Download the Sukoon app and enjoy exclusive deals, faster checkout and order tracking.</p>
        <button type="button" className="conv-popup__cta" onClick={() => close('download')}>Download the app</button>
        <button type="button" className="conv-popup__later" onClick={() => close('no-thanks')}>No thanks</button>
      </div>
    </div>
  )
}

function CookieBar() {
  const { isDismissed, dismiss } = useDesign()
  if (isDismissed('cookies')) return null
  function close(how) {
    track('popup_closed', { popup: 'cookies', how })
    dismiss('cookies')
  }
  return (
    <div className="conv-cookies" role="region" aria-label="Cookies">
      <p>
        We use cookies and similar technologies to improve your experience, personalise content and ads, and
        analyse our traffic. By clicking “Accept all”, you agree to our use of cookies. See our Cookie Policy.
      </p>
      <div className="conv-cookies__buttons">
        <button type="button" onClick={() => close('settings')}>Cookie settings</button>
        <button type="button" className="conv-cookies__accept" onClick={() => close('accept')}>Accept all</button>
      </div>
    </div>
  )
}

function ChatBubble() {
  const { isDismissed, dismiss, visitKey } = useDesign()
  const [openFor, setOpenFor] = useState(null)
  const closed = isDismissed('chat')

  useEffect(() => {
    if (closed) return undefined
    const timer = setTimeout(() => {
      setOpenFor(visitKey)
      track('popup_shown', { popup: 'chat' })
    }, 15000)
    return () => clearTimeout(timer)
  }, [closed, visitKey])

  const open = !closed && openFor === visitKey

  return (
    <div className="conv-chat">
      {open && (
        <div className="conv-chat__panel" role="dialog" aria-label="Chat">
          <div className="conv-chat__head">
            <strong>Sukoon Assistant</strong>
            <button
              type="button"
              aria-label="Close chat"
              onClick={() => {
                track('popup_closed', { popup: 'chat', how: 'x' })
                dismiss('chat')
              }}
            >
              ×
            </button>
          </div>
          <p className="conv-chat__msg">Hi! 👋 Looking for something? I can help you find products, track orders and more.</p>
          <input className="conv-chat__input" placeholder="Type a message…" aria-label="Type a message" />
        </div>
      )}
      <button
        type="button"
        className="conv-chat__bubble"
        aria-label="Open chat"
        onClick={() => setOpenFor(open ? null : visitKey)}
      >
        💬
      </button>
    </div>
  )
}

export default function ConventionalExtras() {
  const toast = useFeature('toastFeedback')
  const arrival = useFeature('arrivalPopup')
  const cookies = useFeature('cookieBar')
  const chat = useFeature('chatBubble')
  return (
    <>
      {toast && <ToastHost />}
      {cookies && <CookieBar />}
      {chat && <ChatBubble />}
      {arrival && <ArrivalPopup />}
    </>
  )
}

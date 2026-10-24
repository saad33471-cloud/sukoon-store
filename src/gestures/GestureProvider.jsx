// Page-wide gestures and gesture hints.
//
// Swipe right to go back: a sideways swipe (≥ 120 px, mostly horizontal) anywhere on the page goes back
// one page or checkout step. An arrow slides in from the left edge as the finger moves, and says
// "Release to go back" once far enough; releasing early cancels. It never goes back into the study
// screens, and does nothing on the first page (nothing to go back to).
//
// Hints: each hint is shown once, only after the person has touched the screen (mouse users never see
// them). Seen hints are remembered per study participant (a new session starts fresh) or per browser.
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import { GestureContext } from './gestureStore.js'
import { GESTURES, SWIPE_BACK_DISTANCE, EDGE_IGNORE, AXIS_LOCK } from './config.js'
import { useStudy } from '../study/studyStore.js'
import { track } from '../study/track.js'
import './gestures.css'

const HINTS_KEY = 'sukoon-gesture-hints'

function readSeenHints() {
  try {
    return JSON.parse(localStorage.getItem(HINTS_KEY)) ?? {}
  } catch {
    return {}
  }
}

// Places where a page-wide swipe must not start
const NO_SWIPE_BACK = '[data-gesture-zone], input, textarea, select, [data-study-ui], .conv-overlay, .study-dialog'

export function GestureProvider({ children }) {
  const navigate = useNavigate()
  const location = useLocation()
  const navigationType = useNavigationType()
  const { session } = useStudy()

  const [touchSeen, setTouchSeen] = useState(false)
  const [seenHints, setSeenHints] = useState(readSeenHints)
  const [pull, setPull] = useState(0) // how far the back arrow has been pulled, in px
  const hintScope = session?.id ?? 'public'

  // Our own record of the pages visited in this tab, so "back" knows where it would lead
  const history = useRef([])
  const [canGoBack, setCanGoBack] = useState(false)
  const path = location.pathname + location.search
  useEffect(() => {
    const stack = history.current
    if (navigationType === 'POP') {
      if (stack[stack.length - 2] === path) stack.pop()
      else stack.splice(0, stack.length, path)
    } else if (navigationType === 'REPLACE' && stack.length) {
      stack[stack.length - 1] = path
    } else if (stack[stack.length - 1] !== path) {
      stack.push(path)
    }
    const previous = stack[stack.length - 2]
    // Mirrors the browser history (outside React), so it has to be updated here
    // eslint-disable-next-line react/set-state-in-effect
    setCanGoBack(Boolean(previous) && !previous.startsWith('/study'))
  }, [path, navigationType])

  function isHintSeen(id) {
    return (seenHints[hintScope] ?? []).includes(id)
  }

  function markHintSeen(id) {
    setSeenHints((all) => {
      if ((all[hintScope] ?? []).includes(id)) return all
      const next = { ...all, [hintScope]: [...(all[hintScope] ?? []), id] }
      try {
        localStorage.setItem(HINTS_KEY, JSON.stringify(next))
      } catch {
        // storage blocked: hints just reappear next visit
      }
      return next
    })
  }

  // Latest values for the document listeners below
  const live = useRef({})
  useEffect(() => {
    live.current = { canGoBack, markHintSeen, navigate }
  })

  // Page-wide swipe right = back
  useEffect(() => {
    let start = null

    const onDown = (event) => {
      if (event.pointerType === 'mouse') return
      setTouchSeen(true)
      if (!GESTURES.swipeBack) return
      if (event.target.closest?.(NO_SWIPE_BACK)) return
      if (event.clientX < EDGE_IGNORE) return // the device's own edge-swipe handles this
      start = { x: event.clientX, y: event.clientY, id: event.pointerId, axis: null }
    }
    const onMove = (event) => {
      if (!start || event.pointerId !== start.id) return
      const dx = event.clientX - start.x
      const dy = event.clientY - start.y
      if (!start.axis && Math.hypot(dx, dy) > AXIS_LOCK) start.axis = Math.abs(dx) > Math.abs(dy) * 1.5 ? 'x' : 'y'
      if (start.axis === 'x' && dx > 0) setPull(Math.min(dx, SWIPE_BACK_DISTANCE * 1.5))
    }
    const onUp = (event, cancelled = false) => {
      if (!start || event.pointerId !== start.id) return
      const dx = event.clientX - start.x
      const wasSideways = start.axis === 'x' && dx > 0
      start = null
      setPull(0)
      if (!wasSideways) return
      const { canGoBack: allowed, markHintSeen: seen, navigate: go } = live.current
      if (!cancelled && dx >= SWIPE_BACK_DISTANCE && allowed) {
        track('gesture', { gesture: 'swipe_back', outcome: 'completed' })
        seen('back')
        go(-1)
      } else {
        track('gesture', {
          gesture: 'swipe_back',
          outcome: 'cancelled',
          reason: !allowed ? 'nothing_to_go_back_to' : cancelled ? 'interrupted' : 'too_short',
        })
      }
    }
    const onCancel = (event) => onUp(event, true)

    document.addEventListener('pointerdown', onDown)
    document.addEventListener('pointermove', onMove)
    document.addEventListener('pointerup', onUp)
    document.addEventListener('pointercancel', onCancel)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerup', onUp)
      document.removeEventListener('pointercancel', onCancel)
    }
  }, [])

  const ready = pull >= SWIPE_BACK_DISTANCE

  return (
    <GestureContext.Provider value={{ touchSeen, canGoBack, isHintSeen, markHintSeen }}>
      {children}
      {pull > 0 && (
        <div
          className={`swipe-back${ready && canGoBack ? ' swipe-back--ready' : ''}`}
          style={{ transform: `translate(${Math.min(pull, SWIPE_BACK_DISTANCE) - 110}px, -50%)` }}
          aria-hidden="true"
        >
          <span className="swipe-back__arrow">←</span>
          <span className="swipe-back__label">
            {!canGoBack ? 'Nothing to go back to' : ready ? 'Release to go back' : 'Go back'}
          </span>
        </div>
      )}
    </GestureContext.Provider>
  )
}

// A sideways swipe on one element (a basket row, a photo). Returns the live drag distance so the element
// can follow the finger, and the event handlers to spread onto the element.
//   allow: 'both' | 'left'   (basket rows only slide left)
//   onSwipe(direction)       called when the finger is lifted past the threshold
//   onCancel()               called when a sideways drag is released too early (logged as a cancelled gesture)
// Elements using this are marked data-gesture-zone, so the page-wide swipe-back leaves them alone.
import { useRef, useState } from 'react'
import { AXIS_LOCK } from './config.js'

export function useSwipe({ onSwipe, onCancel, threshold, allow = 'both', enabled = true }) {
  const [dx, setDx] = useState(0)
  const drag = useRef(null)

  const limit = (d) => (allow === 'left' ? Math.min(d, 0) : d)

  function finish(event, cancelled) {
    const d = drag.current
    drag.current = null
    setDx(0)
    if (!d || d.axis !== 'x') return
    const distance = limit(event.clientX - d.x)
    if (!cancelled && Math.abs(distance) >= threshold) onSwipe(distance < 0 ? 'left' : 'right')
    else onCancel?.()
  }

  const handlers = enabled
    ? {
        'data-gesture-zone': true,
        onPointerDown: (event) => {
          if (event.pointerType === 'mouse') return
          drag.current = { x: event.clientX, y: event.clientY, id: event.pointerId, axis: null }
        },
        onPointerMove: (event) => {
          const d = drag.current
          if (!d || event.pointerId !== d.id) return
          const moveX = event.clientX - d.x
          const moveY = event.clientY - d.y
          if (!d.axis && Math.hypot(moveX, moveY) > AXIS_LOCK) {
            d.axis = Math.abs(moveX) > Math.abs(moveY) * 1.5 ? 'x' : 'y'
            if (d.axis === 'x') {
              // Keep receiving the finger's movement even if it leaves the element; this can throw if the
              // pointer is already gone, which must never break the swipe
              try {
                event.currentTarget.setPointerCapture(event.pointerId)
              } catch {
                // ignore
              }
            }
          }
          if (d.axis === 'x') setDx(limit(moveX))
        },
        onPointerUp: (event) => finish(event, false),
        onPointerCancel: (event) => finish(event, true),
      }
    : {}

  return { dx, handlers }
}

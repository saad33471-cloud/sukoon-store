// Product photos: the photo and a close-up (each product has one photo, so view 2 is a zoomed crop -
// it helps read details). "Photo 1 of 2" says where you are. Everything has a button AND a gesture:
//
//   Switch photo : swipe left / right            or  the ‹ › buttons
//   Zoom in/out  : double-tap (2.5×) or pinch     or  the "Zoom in / Zoom out" button
//   Look around  : while zoomed, drag with one finger (switching photos pauses until zoomed out)
//
// Gestures are touch and pen only, except double-click and drag-to-look-around, which also work with a mouse.
// Switching photos resets the zoom. To add real extra photos later, add entries to VIEWS.
import { useRef, useState } from 'react'
import Button from './Button.jsx'
import { useGestures } from '../gestures/gestureStore.js'
import GestureHint from '../gestures/GestureHint.jsx'
import {
  GESTURES, SWIPE_PHOTO_DISTANCE, AXIS_LOCK, DOUBLE_TAP_MS, DOUBLE_TAP_DISTANCE, TAP_ZOOM, MAX_ZOOM,
} from '../gestures/config.js'
import { track } from '../study/track.js'

const VIEWS = [
  { label: 'Photo', zoom: 1 },
  { label: 'Close-up', zoom: 1.8 },
]

const NO_ZOOM = { scale: 1, x: 0, y: 0 }
const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

// Keep the zoomed photo covering the frame (no empty gaps at the edges)
function fit({ scale, x, y }, width, height) {
  const s = clamp(scale, 1, MAX_ZOOM)
  return { scale: s, x: clamp(x, width - width * s, 0), y: clamp(y, height - height * s, 0) }
}

// Zoom to `scale` keeping the point (px, py) of the frame under the finger
function zoomAround(zoom, scale, px, py, width, height) {
  const ratio = scale / zoom.scale
  return fit({ scale, x: px - (px - zoom.x) * ratio, y: py - (py - zoom.y) * ratio }, width, height)
}

export default function ProductGallery({ product }) {
  const [index, setIndex] = useState(0)
  const [zoom, setZoom] = useState(NO_ZOOM)
  const [dx, setDx] = useState(0) // live swipe distance while switching photos
  const [touching, setTouching] = useState(false) // a finger is on the photo: follow it without animation
  const { markHintSeen } = useGestures()
  const frame = useRef(null)
  const pointers = useRef(new Map()) // finger id -> current position
  const gesture = useRef(null) // what the current touch is doing
  const lastTap = useRef(null)
  const zoomed = zoom.scale > 1.01

  function go(step, method) {
    const next = clamp(index + step, 0, VIEWS.length - 1)
    if (next === index) return false
    setIndex(next)
    setZoom(NO_ZOOM)
    track('photo_change', { productId: product.id, to: VIEWS[next].label, method })
    return true
  }

  function setZoomTo(target, method, px, py) {
    const { width, height } = frame.current.getBoundingClientRect()
    const next = target === 1 ? NO_ZOOM : zoomAround(zoom, target, px ?? width / 2, py ?? height / 2, width, height)
    setZoom(next)
    track('photo_zoom', { productId: product.id, to: next.scale > 1.01 ? 'in' : 'out', method })
  }

  const local = (event) => {
    const r = frame.current.getBoundingClientRect()
    return { x: event.clientX - r.left, y: event.clientY - r.top, width: r.width, height: r.height }
  }

  function onPointerDown(event) {
    if (!GESTURES.photoZoom && !GESTURES.photoSwipe) return
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    setTouching(true)
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      // ignore: the gesture still works without capture
    }
    if (pointers.current.size === 2 && GESTURES.photoZoom && event.pointerType !== 'mouse') {
      // Second finger: start a pinch (this cancels any swipe in progress)
      const [a, b] = [...pointers.current.values()]
      const r = frame.current.getBoundingClientRect()
      setDx(0)
      gesture.current = {
        type: 'pinch',
        startDistance: Math.hypot(a.x - b.x, a.y - b.y),
        startZoom: zoom,
        startScale: zoom.scale,
        mid: { x: (a.x + b.x) / 2 - r.left, y: (a.y + b.y) / 2 - r.top },
      }
    } else if (pointers.current.size === 1) {
      gesture.current = {
        type: 'pending',
        pointerType: event.pointerType,
        start: { x: event.clientX, y: event.clientY, t: Date.now() },
        startZoom: zoom,
      }
    }
  }

  function onPointerMove(event) {
    if (!pointers.current.has(event.pointerId)) return
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    const g = gesture.current
    if (!g) return
    const { width, height } = frame.current.getBoundingClientRect()

    if (g.type === 'pinch' && pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()]
      const scale = clamp((g.startScale * Math.hypot(a.x - b.x, a.y - b.y)) / g.startDistance, 1, MAX_ZOOM)
      setZoom(zoomAround(g.startZoom, scale, g.mid.x, g.mid.y, width, height))
      return
    }
    if (g.type === 'pinch') return

    const moveX = event.clientX - g.start.x
    const moveY = event.clientY - g.start.y
    if (g.type === 'pending' && Math.hypot(moveX, moveY) > AXIS_LOCK) {
      if (zoomed) g.type = 'pan' // zoomed in: one finger looks around the photo
      else if (g.pointerType !== 'mouse' && GESTURES.photoSwipe && Math.abs(moveX) > Math.abs(moveY) * 1.5) g.type = 'swipe'
      else g.type = 'ignore' // vertical movement: let the page scroll
    }
    if (g.type === 'pan') setZoom(fit({ scale: g.startZoom.scale, x: g.startZoom.x + moveX, y: g.startZoom.y + moveY }, width, height))
    if (g.type === 'swipe') setDx(moveX)
  }

  function onPointerUp(event, cancelled = false) {
    if (!pointers.current.has(event.pointerId)) return
    pointers.current.delete(event.pointerId)
    if (pointers.current.size === 0) setTouching(false)
    const g = gesture.current
    if (!g) return

    if (g.type === 'pinch') {
      if (pointers.current.size > 0) return // wait until all fingers are lifted
      gesture.current = null
      const changed = Math.abs(zoom.scale - g.startScale) > 0.1
      const settled = zoom.scale < 1.05 ? NO_ZOOM : zoom
      setZoom(settled)
      track('gesture', { gesture: 'pinch_zoom', outcome: changed ? 'completed' : 'cancelled', reason: changed ? undefined : 'too_small' })
      if (changed) {
        track('photo_zoom', { productId: product.id, to: settled.scale > 1.01 ? 'in' : 'out', method: 'pinch' })
        markHintSeen('photo')
      }
      return
    }

    gesture.current = null
    if (g.type === 'swipe') {
      const distance = event.clientX - g.start.x
      setDx(0)
      if (!cancelled && Math.abs(distance) >= SWIPE_PHOTO_DISTANCE) {
        const moved = go(distance < 0 ? 1 : -1, 'swipe')
        track('gesture', { gesture: 'swipe_photo', outcome: moved ? 'completed' : 'cancelled', reason: moved ? undefined : 'no_more_photos' })
        if (moved) markHintSeen('photo')
      } else {
        track('gesture', { gesture: 'swipe_photo', outcome: 'cancelled', reason: 'too_short' })
      }
      return
    }

    // A tap: two of them close together in time and place make a double-tap
    if (g.type === 'pending' && !cancelled && GESTURES.photoZoom && Date.now() - g.start.t < 500) {
      const p = local(event)
      const previous = lastTap.current
      const now = Date.now()
      if (previous && now - previous.t <= DOUBLE_TAP_MS && Math.hypot(p.x - previous.x, p.y - previous.y) <= DOUBLE_TAP_DISTANCE) {
        lastTap.current = null
        setZoomTo(zoomed ? 1 : TAP_ZOOM, 'double_tap', p.x, p.y)
        track('gesture', { gesture: 'double_tap_zoom', outcome: 'completed', input: g.pointerType })
        markHintSeen('photo')
      } else {
        lastTap.current = { t: now, x: p.x, y: p.y }
      }
    }
  }

  const frameClass = `gallery__frame${zoomed ? ' gallery__frame--zoomed' : ''}`

  return (
    <div className={`gallery${dx === 0 && !touching ? ' gallery--snapping' : ''}`}>
      <div
        ref={frame}
        className={frameClass}
        data-gesture-zone
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(e) => onPointerUp(e)}
        onPointerCancel={(e) => onPointerUp(e, true)}
      >
        <div className="gallery__track" style={{ transform: `translateX(calc(${-index * 100}% + ${dx}px))` }}>
          {VIEWS.map((view, i) => (
            <div className="gallery__view" key={view.label} aria-hidden={i !== index}>
              <div
                className="gallery__zoom"
                style={i === index ? { transform: `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.scale})` } : undefined}
              >
                <img
                  src={product.image}
                  alt={i === 0 ? `${product.name}, ${product.size}` : `Close-up of ${product.name}`}
                  style={{ transform: `scale(${view.zoom})` }}
                  draggable="false"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="gallery__controls">
        <span className="gallery__label" aria-live="polite">
          Photo {index + 1} of {VIEWS.length}: {VIEWS[index].label}{zoomed ? ' (zoomed in)' : ''}
        </span>
        <div className="gallery__arrows">
          <Button variant="secondary" onClick={() => go(-1, 'button')} disabled={index === 0} aria-label="Previous photo">‹</Button>
          <Button variant="secondary" onClick={() => go(1, 'button')} disabled={index === VIEWS.length - 1} aria-label="Next photo">›</Button>
          {GESTURES.photoZoom && (
            <Button variant="secondary" className="gallery__zoom-btn" onClick={() => setZoomTo(zoomed ? 1 : TAP_ZOOM, 'button')}>
              {zoomed ? 'Zoom out' : 'Zoom in'}
            </Button>
          )}
        </div>
      </div>
      <GestureHint id="photo" when={GESTURES.photoSwipe || GESTURES.photoZoom} />
    </div>
  )
}

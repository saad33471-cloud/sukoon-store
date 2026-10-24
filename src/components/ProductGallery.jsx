// Product photos: the photo and a close-up (each product has one photo, so view 2 is a zoomed crop -
// it helps read details). Swipe the photo, or use the ‹ › buttons; "Photo 1 of 2" says where you are.
// To add real extra photos later (e.g. the back of the pack), add them to VIEWS-style entries here.
import { useState } from 'react'
import Button from './Button.jsx'
import { useSwipe } from '../gestures/useSwipe.js'
import { useGestures } from '../gestures/gestureStore.js'
import GestureHint from '../gestures/GestureHint.jsx'
import { GESTURES, SWIPE_PHOTO_DISTANCE } from '../gestures/config.js'
import { track } from '../study/track.js'

const VIEWS = [
  { label: 'Photo', zoom: 1 },
  { label: 'Close-up', zoom: 1.8 },
]

export default function ProductGallery({ product }) {
  const [index, setIndex] = useState(0)
  const { markHintSeen } = useGestures()

  function go(step, method) {
    const next = Math.min(Math.max(index + step, 0), VIEWS.length - 1)
    if (next === index) return false
    setIndex(next)
    track('photo_change', { productId: product.id, to: VIEWS[next].label, method })
    return true
  }

  const { dx, handlers } = useSwipe({
    threshold: SWIPE_PHOTO_DISTANCE,
    enabled: GESTURES.photoSwipe,
    onSwipe: (direction) => {
      const moved = go(direction === 'left' ? 1 : -1, 'swipe')
      track('gesture', { gesture: 'swipe_photo', outcome: moved ? 'completed' : 'cancelled', reason: moved ? undefined : 'no_more_photos' })
      if (moved) markHintSeen('photo')
    },
    onCancel: () => track('gesture', { gesture: 'swipe_photo', outcome: 'cancelled', reason: 'too_short' }),
  })

  return (
    <div className={`gallery${dx === 0 ? ' gallery--snapping' : ''}`}>
      <div className="gallery__frame" {...handlers}>
        <div className="gallery__track" style={{ transform: `translateX(calc(${-index * 100}% + ${dx}px))` }}>
          {VIEWS.map((view, i) => (
            <div className="gallery__view" key={view.label} aria-hidden={i !== index}>
              <img
                src={product.image}
                alt={i === 0 ? `${product.name}, ${product.size}` : `Close-up of ${product.name}`}
                style={{ transform: `scale(${view.zoom})` }}
                draggable="false"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="gallery__controls">
        <span className="gallery__label" aria-live="polite">
          Photo {index + 1} of {VIEWS.length}: {VIEWS[index].label}
        </span>
        <div className="gallery__arrows">
          <Button variant="secondary" onClick={() => go(-1, 'button')} disabled={index === 0} aria-label="Previous photo">‹</Button>
          <Button variant="secondary" onClick={() => go(1, 'button')} disabled={index === VIEWS.length - 1} aria-label="Next photo">›</Button>
        </div>
      </div>
      <GestureHint id="photo" when={GESTURES.photoSwipe} />
    </div>
  )
}

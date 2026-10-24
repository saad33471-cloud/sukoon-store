// A one-time tip about a gesture, shown inline (never a pop-up) and only to people using touch.
// It disappears after "Got it", or by itself once the person has used that gesture.
import { useEffect, useRef } from 'react'
import { useGestures } from './gestureStore.js'
import { HINTS } from './config.js'
import { track } from '../study/track.js'

export default function GestureHint({ id, when = true }) {
  const { touchSeen, isHintSeen, markHintSeen } = useGestures()
  const visible = when && touchSeen && !isHintSeen(id)
  const logged = useRef(false)

  useEffect(() => {
    if (visible && !logged.current) {
      logged.current = true
      track('gesture_hint', { hint: id, action: 'shown' })
    }
  }, [visible, id])

  if (!visible) return null

  return (
    <div className="gesture-hint" role="note">
      <span className="gesture-hint__icon" aria-hidden="true">☝</span>
      <span className="gesture-hint__text">{HINTS[id]}</span>
      <button
        type="button"
        className="btn btn--secondary gesture-hint__ok"
        onClick={() => {
          track('gesture_hint', { hint: id, action: 'dismissed' })
          markHintSeen(id)
        }}
      >
        Got it
      </button>
    </div>
  )
}

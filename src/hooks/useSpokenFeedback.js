// Optional spoken feedback (cognitive model: feedback stage). When switched on, the shop reads short
// confirmations out loud ("Basmati rice is in your basket"), as well as showing them on screen.
// Off by default; switched on from the Help page. Low-load store only, like the text size control.
// Uses the browser's built-in speech (nothing is sent anywhere); does nothing where it is not supported.
import { useCallback, useSyncExternalStore } from 'react'
import { useFeature } from '../design/designStore.js'
import { track } from '../study/track.js'

const STORAGE_KEY = 'sukoon-spoken-feedback'
const listeners = new Set()

export const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window

function readSaved() {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'on'
  } catch {
    return false
  }
}

let enabled = readSaved()

export function setSpokenFeedback(on) {
  if (on === enabled) return
  enabled = on
  try {
    localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off')
  } catch {
    // ignore: the choice just won't be remembered next visit
  }
  if (!on && speechSupported) window.speechSynthesis.cancel()
  track('spoken_feedback', { on })
  listeners.forEach((fn) => fn())
}

function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function isSpokenFeedbackOn() {
  return enabled
}

// [on, setOn] for the setting itself
export function useSpokenFeedbackSetting() {
  const on = useSyncExternalStore(subscribe, () => enabled, () => false)
  return [on, setSpokenFeedback]
}

// speak(text): reads text out loud if the shopper switched it on (never in the conventional store)
export function useSpeak() {
  const conventional = useFeature('plainHelp') // the conventional store has no way to switch it on
  return useCallback(
    (text) => {
      if (!enabled || conventional || !speechSupported) return
      window.speechSynthesis.cancel() // the newest confirmation replaces an unfinished one
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = 0.9 // a little slower than default
      window.speechSynthesis.speak(utterance)
    },
    [conventional],
  )
}

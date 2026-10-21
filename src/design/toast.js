// Conventional feedback: a small message that disappears after 3 seconds (see ToastHost.jsx).
let listener = null

export function onToast(fn) {
  listener = fn
  return () => {
    if (listener === fn) listener = null
  }
}

export function showToast(message) {
  listener?.(message)
}

// A tiny bridge so store pages can report meaningful moments ("search with no results",
// "form errors shown", "order placed") without knowing anything about the study.
// Outside a study task, track() does nothing.
let handler = null

export function setTrackHandler(fn) {
  handler = fn
}

export function track(type, data = {}) {
  handler?.(type, data)
}

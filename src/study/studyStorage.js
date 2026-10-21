// Study data lives in this browser only (nothing is sent anywhere). Each session is saved under its own
// key, so writing one participant's events never rewrites everyone else's.
// Anonymous by design: participant IDs like "P07", no names, no typed form values, no recordings.
// EXPORT TO CSV AFTER EVERY SESSION: clearing the browser's data deletes these.

const INDEX_KEY = 'sukoon-study-index'
const ACTIVE_KEY = 'sukoon-study-active'
const SESSION_PREFIX = 'sukoon-study-session-'

function read(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key))
    return value ?? fallback
  } catch {
    return fallback
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false // storage full or blocked: the dashboard warns the researcher
  }
}

export function listSessionIds() {
  return read(INDEX_KEY, [])
}

export function loadSession(id) {
  return read(SESSION_PREFIX + id, null)
}

export function loadAllSessions() {
  return listSessionIds().map(loadSession).filter(Boolean)
}

export function saveSession(session) {
  const ids = listSessionIds()
  if (!ids.includes(session.id)) write(INDEX_KEY, [...ids, session.id])
  return write(SESSION_PREFIX + session.id, session)
}

export function getActiveId() {
  return read(ACTIVE_KEY, null)
}

export function setActiveId(id) {
  if (id) {
    write(ACTIVE_KEY, id)
  } else {
    try {
      localStorage.removeItem(ACTIVE_KEY)
    } catch {
      // ignore
    }
  }
}

export function deleteAllSessions() {
  try {
    for (const id of listSessionIds()) localStorage.removeItem(SESSION_PREFIX + id)
    localStorage.removeItem(INDEX_KEY)
    localStorage.removeItem(ACTIVE_KEY)
  } catch {
    // ignore
  }
}

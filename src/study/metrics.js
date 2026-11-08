// Turns one task's event log into the measures from the paper and strategy §5C:
//   performance: completion time, success (true/false rate), error count
//   behaviour:   clicks, page views, Back presses, pauses > 10 s, rage clicks
//   gestures:    completed vs cancelled swipes (the gesture true/false rate), and for removing items and
//                changing photos and zooming, how many times a gesture vs a button was used
//   Norman's stages (docs/COGNITIVE_MODEL.md): behavioural signs of the two "gulfs"
//     gulf of execution  - time to first action (perceive, understand, decide before acting), Help visits
//     gulf of evaluation - time from reaching the goal to saying "I have finished", pages visited after
//                          the goal was reached (re-checking), and false finishes (said done, but was not)
// and maps them to the paper's Low / Medium / High load bands (O'Donnell & Eggemeier, 1986).

export function computeTaskMetrics(events, task) {
  const ofType = (type) => events.filter((e) => e.type === type)
  const clicks = ofType('click')
  const idles = ofType('idle')
  const target = task.targetProducts

  const wrongItemsAdded = target
    ? ofType('basket_add').filter((e) => !target.includes(e.productId)).length
    : 0

  // Norman's stages. Shopping clicks and keyboard activations both count as a first action.
  const start = ofType('task_start')[0]?.t
  const end = ofType('task_end')[0]
  const firstAction = events.find((e) => e.type === 'click' || e.type === 'activate')
  const success = ofType('success_reached')[0]
  const goalChecked = Boolean(task.check) // information tasks are scored from the answer instead

  const gestures = ofType('gesture')
  const completed = gestures.filter((e) => e.outcome === 'completed')
  const byMethod = (type, method) => ofType(type).filter((e) => e.method === method).length

  return {
    clicks: clicks.length,
    pageViews: ofType('page_view').length,
    backNavigations: ofType('back_forward').length,
    formErrorEvents: ofType('form_errors').length, // pressed Continue with mistakes
    fieldErrorEvents: ofType('field_error').length, // left a field with a mistake
    wrongItemsAdded,
    searches: ofType('search').length,
    searchesWithNoResults: ofType('search').filter((e) => e.results === 0).length,
    idlePeriods: idles.length, // pauses of more than 10 seconds (hesitation)
    longestIdleS: idles.length ? round1(Math.max(...idles.map((e) => e.ms)) / 1000) : 0,
    rageClicks: countRageClicks(clicks),
    gesturesCompleted: completed.length,
    gesturesCancelled: gestures.length - completed.length,
    swipeBacks: completed.filter((e) => e.gesture === 'swipe_back').length,
    removesBySwipe: byMethod('remove_item', 'swipe'),
    removesByButton: byMethod('remove_item', 'button'),
    photoChangesBySwipe: byMethod('photo_change', 'swipe'),
    photoChangesByButton: byMethod('photo_change', 'button'),
    zoomsByGesture: ofType('photo_zoom').filter((e) => e.method !== 'button').length, // double-tap or pinch
    zoomsByButton: byMethod('photo_zoom', 'button'),
    gestureHintsShown: ofType('gesture_hint').filter((e) => e.action === 'shown').length,
    // Gulf of execution
    timeToFirstActionS: start !== undefined && firstAction ? round1((firstAction.t - start) / 1000) : null,
    helpViews: ofType('page_view').filter((e) => e.path.startsWith('/help')).length,
    // Gulf of evaluation (only for tasks whose goal is checked automatically, and only once it was met)
    successToFinishS: success && end?.outcome === 'finished' ? round1((end.t - success.t) / 1000) : null,
    pageViewsAfterSuccess: success ? ofType('page_view').filter((e) => e.t > success.t).length : null,
    falseFinish: goalChecked && end ? end.outcome === 'finished' && !success : null,
  }
}

// 3 or more clicks within 1 second, within 30 px of each other = one rage-click burst
function countRageClicks(clicks) {
  let bursts = 0
  let i = 0
  while (i < clicks.length) {
    let j = i
    while (
      j + 1 < clicks.length &&
      clicks[j + 1].t - clicks[i].t <= 1000 &&
      Math.hypot(clicks[j + 1].x - clicks[i].x, clicks[j + 1].y - clicks[i].y) <= 30
    ) {
      j++
    }
    if (j - i + 1 >= 3) {
      bursts++
      i = j + 1
    } else {
      i++
    }
  }
  return bursts
}

// Error count used for the load band (strategy §5C):
// form errors + field errors + wrong items + Back presses
export function errorCount(result) {
  return result.formErrorEvents + result.fieldErrorEvents + result.wrongItemsAdded + result.backNavigations
}

// Strategy §5D:
//   Low    - success, time ≤ 1.5 × expert, 0–1 errors
//   Medium - success, but time ≤ 3 × expert or 2–3 errors
//   High   - failure, gave up, timeout, time > 3 × expert, or more than 3 errors
export function loadBand(result, expertSeconds) {
  if (!result.success) return 'High'
  const ratio = result.durationS / expertSeconds
  const errors = errorCount(result)
  if (ratio <= 1.5 && errors <= 1) return 'Low'
  if (ratio <= 3 && errors <= 3) return 'Medium'
  return 'High'
}

export function round1(n) {
  return Math.round(n * 10) / 10
}

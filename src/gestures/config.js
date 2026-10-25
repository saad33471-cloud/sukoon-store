// Touch gestures (Phase 9): optional SHORTCUTS, never the only way to do something.
// Every gesture has a visible button that does the same thing (strategy: recognition over recall).
// The same gestures run in BOTH stores, so the low-load vs conventional comparison stays about load.
//
// Safety rules for older users:
// - touch and pen only (a mouse drag never triggers a gesture)
// - the movement must be mostly sideways (1.5× more horizontal than vertical) and travel a set distance
// - no time limit: slow swipes count
// - swipe-back ignores touches that start near the left edge, where phones and tablets have their own
//   "back" swipe, so the two never fire together

export const GESTURES = {
  swipeBack: true, // swipe right across the page -> previous page or checkout step
  swipeToRemove: true, // swipe left on a basket item -> remove it (Undo available)
  photoSwipe: true, // swipe the product photo -> photo / close-up
  photoZoom: true, // double-tap or pinch the product photo -> zoom in / out (the Zoom button does the same)
}

export const SWIPE_BACK_DISTANCE = 120 // px
export const SWIPE_REMOVE_DISTANCE = 120 // px
export const SWIPE_PHOTO_DISTANCE = 60 // px
export const EDGE_IGNORE = 30 // px from the left edge: left to the device's own back swipe
export const AXIS_LOCK = 12 // px of movement before deciding "sideways" or "scrolling"
export const DOUBLE_TAP_MS = 350 // two taps within this time = a double-tap (generous for slower tapping)
export const DOUBLE_TAP_DISTANCE = 40 // px: the two taps may land this far apart (unsteady hands)
export const TAP_ZOOM = 2.5 // zoom level after a double-tap or the Zoom button
export const MAX_ZOOM = 4 // pinch limit

// One-time hints, shown only after the person has used touch at least once
export const HINTS = {
  back: 'Tip: you can swipe right across the screen to go back.',
  remove: 'Tip: swipe an item to the left to remove it. You can undo it.',
  photo: 'Tip: swipe the photo to see a close-up, or double-tap it to zoom in.',
}

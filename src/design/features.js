// The CONVENTIONAL baseline: what changes when the store runs in the "conventional" condition.
// Each feature copies a pattern that is common on real e-commerce sites, and each can be switched
// off on its own (set to false) - e.g. to test later which single feature matters most.
//
// Deliberately NOT changed between conditions, so only extraneous load differs:
// catalogue, prices, colours, wording ("basket"), and the checkout steps.

export const CONVENTIONAL_FEATURES = {
  // ---- Pop-ups and banners (strategy §1) ----
  arrivalPopup: true, // "Get our app" pop-up shortly after arriving, closed with a small ×
  cookieBar: true, // cookie consent bar fixed across the bottom of the screen
  promoCarousel: true, // auto-rotating promotional banner at the top of the home page
  chatBubble: true, // chat bubble that opens by itself after 15 seconds

  // ---- Dense layout (strategy §2–3) ----
  smallText: true, // 14px text, tighter spacing, 36px buttons, plain (un-underlined) links, no text-size control
  iconNav: true, // icon navigation; categories and "My orders" inside hover menus; small header search
  denseGrid: true, // 5-column product grid, 20 products per page, "Just for you" instead of "Buy again"
  toastFeedback: true, // "Added to basket" toast that disappears after 3 seconds
  plainHelp: true, // "Help centre" with contact details only: no step-by-step guides, no spoken-feedback setting
}

export const DESIGNS = {
  'low-load': 'Low-load design (this store)',
  conventional: 'Conventional design (baseline)',
}

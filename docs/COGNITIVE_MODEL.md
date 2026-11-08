# Cognitive model of Sukoon Store

This document describes how an older shopper mentally processes Sukoon Store while doing the study's four
tasks, and shows which design decision in the app supports each step. It has three parts:

1. **Norman's seven stages of action** (Norman, 2013) as the main model: how a shopper gets from a goal to
   an action, and from the screen back to "did it work?".
2. **Task-level walkthroughs** of the four study tasks, stage by stage.
3. **The Keystroke-Level Model (KLM)** (Card, Moran & Newell, 1980): predicted times for each task in both
   stores, compared with the measured times in the analysis (Table 6).

Section 6 lists which measure in the study tests each stage.

> **About the users.** The model does not assume that every older adult has poor vision, memory or motor
> control. Abilities vary widely. The design lets people adjust it (text size, spoken messages) and avoids
> making anyone depend on an ability they may not have. The study profile records reading glasses, device
> use and online-shopping experience, so differences between participants can be reported.

---

## 1. The model in one picture

```
                 GOAL  "I need rice"
                  │
   ┌──────────────┴──────────────┐
   │   GULF OF EXECUTION         │          GULF OF EVALUATION
   │  1 Goal formation           │          7 Compare with goal  "Is rice in my basket?"
   │  2 Plan / intention         │          6 Interpret          "✓ 1 in your basket"
   │  3 Specify action sequence  │          5 Perceive           sees the badge, hears it
   │  4 Perform the action ──────┼──► SHOP ─┘
   └─────────────────────────────┘
        perception · attention · working memory · decision · motor control
```

The **gulf of execution** is the distance between what the shopper wants and the actions the shop offers.
The **gulf of evaluation** is the distance between what the shop shows and whether the shopper can tell
that the goal was met. A low-load design narrows both. The conventional baseline widens them on purpose
with pop-ups, dense pages, hidden menus and messages that disappear.

The six cognitive processes in the teacher's list map onto the stages like this:

| Cognitive process | Norman stage(s) | Main risk for an older shopper |
| --- | --- | --- |
| Goal formation | 1 | Not knowing where to begin |
| Perception | 5 and the "look for it" part of 3 | Small text, low contrast, clutter, moving content |
| Comprehension | 2, 6 | Unfamiliar words, icons with no labels |
| Decision-making | 3 | Too many choices on one screen |
| Action execution (motor) | 4 | Small or close-together targets, precise gestures, typing |
| Feedback processing | 6, 7 | Missing or brief confirmations |
| Memory and learning | across the whole cycle | Having to remember paths, codes or earlier screens |

---

## 2. Stage by stage: what Sukoon does

| # | Stage | Shopper's thought | Risk | Sukoon Store (low-load) | Conventional baseline |
| --- | --- | --- | --- | --- | --- |
| 1 | Goal formation | "I want to buy rice." | Not knowing where to begin | Home page states the 3 key facts (pay cash, free delivery, phone help) and shows 6 categories and "Buy again" ([Home.jsx](../src/pages/Home.jsx)). [Help](../src/pages/Help.jsx) has a "How do I…?" guide for each main task. | Promo carousel and a 20-product grid; Help centre has contact details only |
| 2 | Intention | "I'll search for it." | Not seeing what the shop can do | One big search box with a written **Search** button; navigation (Home, My orders, Help) always visible ([Header.jsx](../src/components/Header.jsx)) | Small 🔍 search; categories and My orders hidden in drop-down menus ([ConventionalHeader.jsx](../src/design/ConventionalHeader.jsx)) |
| 3 | Action sequence | "Type rice, press Search, pick the 5 kg bag." | Too many options; forgetting the steps | 6–8 products per page; each card has photo, name **with pack size**, price and one button ([ProductCard.jsx](../src/components/ProductCard.jsx)); checkout is 4 numbered steps ([StepIndicator.jsx](../src/components/StepIndicator.jsx)); search accepts Roman Urdu and typos ([search.js](../src/utils/search.js)) | 20 products per page |
| 4 | Perform | Taps **Add to basket** | Missing small targets; accidental taps | 48 px targets, 16 px+ text, adjustable text size ([useTextSize.js](../src/hooks/useTextSize.js)); every gesture also has a button ([gestures/](../src/gestures/)) | 36 px buttons, 14 px text, no text-size control |
| 5 | Perceive | Looks at the card | Missing a brief or off-screen message | A lasting "✓ 1 in your basket" badge on the photo; optional **spoken** message ([useSpokenFeedback.js](../src/hooks/useSpokenFeedback.js)) | A toast that disappears after 3 s ([toast.js](../src/design/toast.js)) |
| 6 | Interpret | "That tick means it worked." | Ambiguous symbols | Words with the tick, and a count in words in the header ("Basket (2)") | Small count bubble on an icon |
| 7 | Evaluate | "Yes, rice is in my basket." | Uncertainty, so re-checking or repeating | Confirmation stays on screen; order page says "Thank you. Your order is placed." with a big order number ([OrderDetails.jsx](../src/pages/OrderDetails.jsx)) | Same order page; less confidence because of the earlier steps |

**Error recovery across all stages.** Remove has **Undo**, which puts the item back in the same place
([Basket.jsx](../src/pages/Basket.jsx)). Each checkout step has a **Back** button, and the review page has a
**Change** link for every section ([Review.jsx](../src/pages/checkout/Review.jsx)). Form errors appear in
a summary and next to each field ([ErrorSummary.jsx](../src/components/ErrorSummary.jsx)). The **Place
order** button shows the amount and turns off after one press, so an order cannot be placed twice.

---

## 3. Task walkthroughs (the four study tasks)

Each table follows the format of the medication-reminder example. The A versions are shown; the B versions
use the same template with a different product, address and order number ([tasks.js](../src/study/tasks.js)).

### T1: Find a 5 kg bag of basmati rice and add it

| Stage | Shopper's mental process | Possible difficulty | How the low-load design responds |
| --- | --- | --- | --- |
| Goal formation | "I need rice." | Where to start? | Search box and categories are the first things on the page |
| Perception | Looks for a way to find rice | A carousel or pop-up takes attention first | No moving content, no pop-ups |
| Comprehension | Reads "Search" and "Flour, rice and daal" | Unfamiliar icons | Written labels next to every icon |
| Decision | Basmati or sella? 5 kg or 10 kg? | Similar products look alike | Pack size is part of the product name; few products on each page |
| Action | Taps **Add to basket** | Small target | Full-width 48 px button |
| Feedback | Checks it worked | A 3-second toast is easy to miss | Lasting "✓ 1 in your basket", optionally spoken |
| Memory and learning | Next time | Remembering the path | Search is in the same place on every page; "Buy again" on the home page |

### T2: Change the sugar to 2 bags and keep the tea

| Stage | Shopper's mental process | Possible difficulty | How the low-load design responds |
| --- | --- | --- | --- |
| Goal formation | "I need more sugar." | Where are the things I'm buying? | **Basket** is written in words at the top of every page |
| Perception and comprehension | Finds the sugar row | Crowded rows | One row per item: photo, name, size, price each |
| Decision | Press + or type a number? | Tiny drop-downs | Big **−  1  +** buttons, no typing ([QuantityStepper.jsx](../src/components/QuantityStepper.jsx)) |
| Action | Taps **+** once | Pressing Remove by mistake | Remove is a quiet text button set apart from +/−, and it can be undone |
| Feedback | Sees "2" and the new total | The total changing far from the button | The number is between the buttons; the line total is on the same row |

### T3: Order the basket to your own home and pay in cash

| Stage | Shopper's mental process | Possible difficulty | How the low-load design responds |
| --- | --- | --- | --- |
| Goal formation | "Buy what's in my basket." | Not knowing checkout has several steps | "Step 1 of 4: Check your basket" at the top |
| Decision | Saved address or a new one? | Too many fields; postcode fields that don't apply in Pakistan | Two big choices. The new-address form asks only what a rider needs (city, area, street, landmark, mobile) |
| Action | Types name, address and phone | Typing errors | Each field has its own label and hint; the mobile number is formatted while typing ([validation.js](../src/utils/validation.js)) |
| Decision | How to pay? | Unfamiliar payment forms | **Cash on Delivery** is chosen already, so nothing has to be typed |
| Evaluation before acting | Checks the order | Unclear what will happen | Review page with a **Change** link for each section; the button says "Place order" with the amount to pay |
| Feedback | Order placed? | Doubt, and pressing twice | Button shows "Placing your order…" and then "Thank you. Your order is placed." |
| Memory | "What was my order number?" | Has to remember it | Big order number, a "Print this page" button, and **My orders** |

### T4: On which day will order SK-30001 arrive?

| Stage | Shopper's mental process | Possible difficulty | How the low-load design responds |
| --- | --- | --- | --- |
| Goal formation and intention | "My past orders should be somewhere." | Orders hidden in an account menu | **My orders** is always visible in the top bar |
| Perception | Scans the list for SK-30001 | Similar orders (their own T3 order is there too) | Each card begins with "Order SK-…" in large type and "arriving Friday 13 November" in words |
| Comprehension | Reads the date | Dates like 13/11 | Day and month in words ([dates.js](../src/utils/dates.js)) |
| Memory | Remembers the day until asked | Working-memory load | The answer is a full date in words, so it is easy to keep in mind |

---

## 4. Principles and where they are in the app

| Principle | What it means here | Where in the app |
| --- | --- | --- |
| Recognition over recall | Show options instead of making people remember them | Always-visible navigation; "Buy again"; Help steps use the exact button labels; "Put these items in my basket again" on [Orders.jsx](../src/pages/Orders.jsx) |
| Reduced cognitive load | Few choices and no distractions | 6 categories, 8 products per page, one main button per screen, no pop-ups, carousels or chat ([features.js](../src/design/features.js) lists everything the baseline adds) |
| Consistency | The same thing looks and works the same everywhere | One [Button.jsx](../src/components/Button.jsx), one header, the same wording in both stores |
| Visibility of system status | Always show where you are and what is happening | Step indicator, "Adding…" and "Placing your order…" states, basket count in words |
| Error prevention | Make mistakes hard to make and easy to fix | Undo, Back and Change, inline validation, Place order works only once, Cash on Delivery already chosen |
| Feedback | Every action gets a visible (and optionally spoken) result | Lasting ✓ messages; spoken messages (new, off by default, switched on in Help) |
| Accessibility | Works for different eyesight, hand steadiness and experience | Text size control, 48 px targets, high contrast, a button for every gesture, screen-reader labels |
| User control | The shopper decides, and can go back | Back on every step, Change on review, Undo, Keep shopping |

---

## 5. Keystroke-Level Model: predicted task times

KLM predicts how long an **expert with no errors** needs, by adding up standard operator times. It counts
only the physical steps and the routine mental preparation that each design requires. It does not count
searching a cluttered screen or recovering from mistakes. Real older users will be several times slower
than KLM predicts. The useful number is the **difference** between the two stores.

**Operators** (tablet, touch):

| Operator | Meaning | Time | Source |
| --- | --- | --- | --- |
| M | Mental preparation (decide, find, check) | 1.35 s | Card, Moran & Newell (1980) |
| T | Tap a target = point (P 1.1 s) + press (BB 0.2 s) | 1.30 s | Card, Moran & Newell (1980) |
| K | One key on the on-screen keyboard | 0.60 s | **Assumption** (KLM's range is 0.08 s for a skilled typist to 1.2 s for someone unfamiliar with a keyboard). Changing K changes T3 by the same amount in both stores, so the difference does not depend on it |
| R | Waiting for the system | as built | "Placing your order" waits 1.2 s ([Review.jsx](../src/pages/checkout/Review.jsx)) |

**Rules used:** an M before each new decision or check, and before each typed field (recalling the
detail). The final **I have finished** tap is included because task time ends there. In the conventional
store, the "Get our app" pop-up appears in every task 1.5 s after the shop opens, and closing it costs M + T. In T3,
the cookie bar covers the bottom buttons and the chat window opens after 15 s, and each costs M + T to
close.

| Task | Low-load sequence | Ops | Conventional adds | KLM low-load | KLM conventional | Difference |
| --- | --- | --- | --- | --- | --- | --- |
| T1 Find and add | M T(search box) 4K("rice") T(Search) M(choose 5 kg basmati) T(Add) M(check ✓) T(finish) | 4M 4T 4K | pop-up: M T | 13.0 s | 15.7 s | +2.7 s |
| T2 Change quantity | M T(Basket) M(find sugar) T(+) M(check 2) T(finish) | 3M 3T | pop-up: M T | 8.0 s | 10.6 s | +2.7 s |
| T3 Checkout | 8 decision/check Ms + 4 Ms before typed fields; 13 taps (Basket, Continue, Different address, 5 field/list taps, City choice, 3 Continue/Place order, finish); 46 keys (name 12, area 8, street 15, mobile 11); R 1.2 s | 12M 13T 46K R | pop-up, cookie bar, chat: 3 × (M T) | 61.9 s | 69.9 s | +8.0 s |
| T4 Find information | M T(My orders) M(find SK-30001) M(read date) T(finish) | 3M 2T | pop-up: M T; My orders inside the Account menu: M T | 6.7 s | 12.0 s | +5.3 s |

The same numbers are in `KLM_SECONDS` in [analyse.py](../analysis/analyse.py), and **Table 6** of the
analysis report compares them with the measured medians. **How to read Table 6:** if the measured extra time
on the conventional store is much larger than the KLM difference, the extra time came from perceiving,
understanding and deciding (extraneous cognitive load) rather than from extra taps. That supports the
study's argument that the baseline is harder because of clutter and interruptions, not only because it has
more steps.

*If you change a task, a page flow or a conventional feature, recount the operators here and update
`KLM_SECONDS` to match.*

---

## 6. How the study measures each stage

The study already measured overall performance (time, success, errors) and workload (Paas, NASA-TLX).
The measures below were added so that each part of the model can be tested. All of them are exploratory and
are reported in **Table 5** and **Figure 6** of the analysis.

| Model part | Behavioural measure (automatic, from the event log) | Self-report (after each store) |
| --- | --- | --- |
| Goal formation / gulf of execution | `time_to_first_action_s`: seconds from the task start to the first tap or click. `help_views`: visits to the Help page | "I always knew what to press next." (decision) |
| Perception | `idle_periods_over_10s` (existing) | "I could easily see what I was looking for on the screen." |
| Comprehension | `searches_no_results` (existing) | "I understood the words and pictures in this shop." |
| Action execution | `rage_clicks`, `wrong_items_added`, `gestures_cancelled` (existing) | "It was easy to press the right thing without mistakes." |
| Feedback / gulf of evaluation | `success_to_finish_s`: seconds from reaching the goal to pressing **I have finished**. `page_views_after_success`: re-checking. `false_finish`: pressed finished but the goal was not met | "After I pressed something, I could tell whether it had worked." |
| Memory and learning | Order check (part 2 vs part 1 times, existing) | "I could use this shop again without help." |

The six statements are in `STAGE_STATEMENTS` ([questionnaires.js](../src/study/questionnaires.js)). They are
asked once per store, right after that store's NASA-TLX, on the same five-point agree scale as the profile
questions. They were written for this study and are not a validated scale, so report them item by item.

`spoken_feedback_on` records whether the participant switched on spoken messages, so any effect of that
setting can be checked. It is turned off at the start of every session.

---

## 7. Limitations

- KLM assumes error-free expert performance and fixed operator times. It cannot model the visual search
  that clutter causes. That is why it is used here for comparison, not to predict real times.
- The Help guides and spoken messages exist only in the low-load store (switch `plainHelp` in
  [features.js](../src/design/features.js)). They are part of the low-load design, but they are also a
  difference between the stores. `help_views` and `spoken_feedback_on` show how often participants used them.
- Norman's stages are a descriptive model. The stage statements measure how participants *perceived*
  each stage, not the stage itself.

## References

- Card, S. K., Moran, T. P., & Newell, A. (1980). The keystroke-level model for user performance time
  with interactive systems. *Communications of the ACM, 23*(7), 396–410.
- Norman, D. A. (2013). *The design of everyday things* (Revised and expanded ed.). Basic Books.

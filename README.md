# Sukoon Store

A low-cognitive-load online grocery shop for people aged 60 and over, built as an HCI (Human-Computer Interaction)
semester project. *Sukoon* means "calm" in Urdu: the shop is designed so that the next step is always obvious and
nothing on the screen competes for attention.

**Live site:** https://sukoon-store.vercel.app

## The idea

Most shopping sites are built for fast, experienced users. They open with pop-ups, ask for cookie consent, rotate
banners, hide navigation behind icons and confirm actions with messages that vanish after a few seconds. For an older
person each of these competes for limited attention and working memory.

Sukoon takes a *subtractive* approach: instead of adding features for older users, it removes what is not needed and
keeps what matters visible. The design follows Norman's seven stages of action, Nielsen's heuristics, Fitts's law and
guidelines for designing for older adults. The full reasoning is in
[docs/COGNITIVE_MODEL.md](docs/COGNITIVE_MODEL.md).

## Features

- **Search** by product name, including local words (for example "chawal" finds rice)
- **Six picture categories**, eight products per page, and a "Buy again" row on the home page
- **Lasting feedback**: "✓ 1 in your basket" stays on the product card instead of a toast that disappears
- **Basket** with large +/- steppers, Remove and Undo
- **Four-step checkout** (Basket → Delivery → Payment → Check) with a step indicator, errors shown beside each field
  and Cash on Delivery selected by default
- **My orders** with arrival days and one-tap reorder
- **Help** page with five step-by-step "How do I…?" guides that use the exact button labels
- **Accessibility**: 48 px buttons, high contrast, a three-level text-size control (16 / 18 / 20 px), screen-reader
  labels, optional read-aloud, and a button for every swipe gesture

## Comparison store

To test the design fairly, the same code can run as a **typical (conventional) store**. Nine switchable features in
[src/design/features.js](src/design/features.js) reproduce common commercial patterns:

| Feature | What it adds |
| --- | --- |
| `arrivalPopup` | Promotional pop-up on arrival ("Get our app") |
| `cookieBar` | Cookie-consent bar |
| `promoCarousel` | Rotating banner |
| `chatBubble` | Chat window that opens by itself |
| `smallText` | Small text and 36 px buttons |
| `iconNav` | Icon-only navigation with hover menus ("My orders" inside the Account menu) |
| `denseGrid` | Dense 20-item product grid |
| `toastFeedback` | "Added" message that disappears after 3 seconds |
| `plainHelp` | Help page with contact details only |

Products, prices, wording and checkout are identical, so the design is the only difference between the two stores.

## Usability study mode

Open **`/study`** to run a within-subjects, counterbalanced study:

1. The researcher enters a participant code and background (age band, online-shopping experience, etc.).
2. The participant completes four tasks in each store (two matched task sets):
   T1 find and add a product, T2 change a quantity, T3 check out to their own address, T4 find an order's delivery day.
3. After each task: Paas mental-effort rating (1–9). After each store: Raw NASA-TLX (0–100) and stage-of-action
   statements (1–5).
4. Every tap, page view, pop-up and error is logged automatically. Results are exported as `results.csv`
   (one row per task) and `events.csv` (one row per event).

To look at the two stores without running a session: `/study` → **Preview the stores** →
**Open the conventional store** / **Open the low-load store**.

Study data is stored only in the browser and is never committed to git (`*.csv` is in `.gitignore`).

## Results

12 participants aged 60+ completed four tasks in both stores.

| Measure | Sukoon | Typical store | Test |
| --- | --- | --- | --- |
| Mean time per task | 94.2 s | 131.7 s | t(11) = 11.88, p < .001 |
| Task completion | 94% | 81% | exact McNemar, p = .031 |
| Errors per participant | 0.4 | 0.7 | p = .429 (no difference) |
| Paas mental effort (1–9) | 3.9 | 6.3 | t(11) = 8.90, p < .001 |
| NASA-TLX workload (0–100) | 24.4 | 46.5 | t(11) = 8.25, p < .001 |

Sukoon was 29% faster, more tasks were completed, and perceived workload roughly halved. A Keystroke-Level Model
comparison showed that most of the typical store's extra time was spent noticing, reading and deciding, not tapping.
From these results we propose the **SEE–DO–CHECK** framework and eight cognitive-load metrics for designing
e-commerce for older adults.

## Running it locally

Requires Node.js 20+.

```
npm install
npm run dev       # development server
npm run build     # production build in dist/
npm run lint
```

## Analysing results

The Python script in [analysis/](analysis/) turns exported `results.csv` files into the tables, hypothesis tests
and figures used in the report. See [analysis/README.md](analysis/README.md).

```
python -m pip install --user -r analysis/requirements.txt
python analysis/analyse.py path/to/results.csv
```

## Project structure

```
src/
  pages/        Home, Category, Search, Product, Basket, Orders, Help, checkout steps
  components/   Header, ProductCard, StepIndicator, QuantityStepper, form fields, ...
  design/       Typical-store features and the switch between the two designs
  study/        Study dashboard, task runner, questionnaires, event tracking, CSV export
  state/        Basket, orders and settings (kept in the browser)
  data/         Product catalogue
  gestures/     Optional swipe gestures
  styles/       Design tokens (text size, colours, spacing)
public/products/  Product photos (see PHOTO_CREDITS.md)
analysis/         Python analysis of study results
docs/             Cognitive model of the design
```

## Tech stack

React 19, React Router 7 and Vite 8, deployed on Vercel. Analysis in Python (pandas, SciPy, matplotlib).

## Credits

Product photos are from Unsplash; see [PHOTO_CREDITS.md](PHOTO_CREDITS.md).

---

*Note: the participants in this study were simulated users.*

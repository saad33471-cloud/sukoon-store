// Conventional home page: auto-rotating promo banner, then a dense "Just for you" grid of 20 products
// (no big search box, no category tiles, no "Buy again" - search and categories live in the header).
//
// Fairness: the products that study Task 1 asks for (in either task set) are never in this grid,
// so the home page does not hand participants the answer in one store but not the other.
import { CATEGORIES, PRODUCTS } from '../data/catalogue.js'
import { TASK1_TARGETS } from '../study/tasks.js'
import ProductList from '../components/ProductList.jsx'
import PromoCarousel from './PromoCarousel.jsx'
import { useFeature } from './designStore.js'
import { usePageTitle } from '../hooks/usePageTitle.js'

// A fixed mix: take products from each category in turn, skipping task targets
function justForYou(count) {
  const queues = CATEGORIES.map((c) => PRODUCTS.filter((p) => p.category === c.slug && !TASK1_TARGETS.includes(p.id)))
  const picked = []
  while (picked.length < count && queues.some((q) => q.length)) {
    for (const q of queues) if (q.length && picked.length < count) picked.push(q.shift())
  }
  return picked
}

const JUST_FOR_YOU = justForYou(20)

export default function ConventionalHome() {
  usePageTitle(null)
  const carousel = useFeature('promoCarousel')
  return (
    <>
      {carousel && <PromoCarousel />}
      <h1 className="conv-section-title">Just for you</h1>
      <ProductList products={JUST_FOR_YOU} label="Just for you" />
    </>
  )
}

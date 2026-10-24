// Home page (low-load). Search lives in the header bar, always visible, so the page itself shows only:
//   1. A calm welcome banner: one heading and the three facts shoppers ask first (static, not a carousel)
//   2. Categories (6)     - for browsing, each with a photo AND a written label
//   3. Buy again (max 4)  - recognition instead of recall (strategy §2): their usual items, one click away
// No sliding banners, offers, timers or pop-ups (strategy §1).
// Paper: "the first impression feels that too much is displayed".
import { Link } from 'react-router-dom'
import { CATEGORIES, getProduct } from '../data/catalogue.js'
import { buyAgainProductIds } from '../data/pastOrders.js'
import { FREE_DELIVERY_FROM } from '../utils/orderMaths.js'
import { formatPrice } from '../utils/format.js'
import ProductList from '../components/ProductList.jsx'
import Icon from '../components/Icon.jsx'
import { usePageTitle } from '../hooks/usePageTitle.js'
import { useDesign } from '../design/designStore.js'
import ConventionalHome from '../design/ConventionalHome.jsx'

export default function Home() {
  const { design } = useDesign()
  if (design === 'conventional') return <ConventionalHome />
  return <LowLoadHome />
}

function LowLoadHome() {
  usePageTitle(null)
  const buyAgain = buyAgainProductIds(4).map(getProduct).filter(Boolean)

  return (
    <>
      <section className="welcome" aria-labelledby="welcome-heading">
        <h1 id="welcome-heading">Your groceries, delivered to your door</h1>
        <ul className="welcome__facts">
          <li><Icon name="cash" size={28} /> Pay in cash when it arrives</li>
          <li><Icon name="truck" size={28} /> Free delivery over {formatPrice(FREE_DELIVERY_FROM)}</li>
          <li><Icon name="phone" size={28} /> Help: <a href="tel:080012345">0800-12345</a></li>
        </ul>
      </section>

      <section className="section" aria-labelledby="categories-heading">
        <h2 id="categories-heading">Shop by category</h2>
        <ul className="category-grid">
          {CATEGORIES.map((category) => (
            <li key={category.slug}>
              <Link to={`/category/${category.slug}`} className="category-tile">
                <img className="category-tile__photo" src={category.image} alt="" />
                <span className="category-tile__name">{category.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {buyAgain.length > 0 && (
        <section className="section" aria-labelledby="buy-again-heading">
          <h2 id="buy-again-heading">Buy again</h2>
          <p className="section__intro">Things you ordered before.</p>
          <ProductList products={buyAgain} label="Buy again" />
          <p><Link to="/orders">See all your past orders</Link></p>
        </section>
      )}
    </>
  )
}

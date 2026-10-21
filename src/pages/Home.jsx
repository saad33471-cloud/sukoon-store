// Home page: only three things.
//   1. Search             - for "I know what I want"
//   2. Categories (6)     - for browsing
//   3. Buy again (max 4)  - recognition instead of recall (strategy §2): their usual items, one click away
// Search and categories come first so both main ways to shop are visible without scrolling on a laptop
// (paper: load rises when users "don't immediately find what they are looking for").
// No banners, carousels, offers or pop-ups (strategy §1). Paper: "the first impression feels that too much is displayed".
import { Link } from 'react-router-dom'
import { CATEGORIES, getProduct } from '../data/catalogue.js'
import { buyAgainProductIds } from '../data/pastOrders.js'
import SearchBox from '../components/SearchBox.jsx'
import ProductList from '../components/ProductList.jsx'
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
      <h1>Welcome to Sukoon Store</h1>
      <p>Groceries delivered to your door. Pay in cash when your order arrives.</p>

      <SearchBox />

      <section className="section" aria-labelledby="categories-heading">
        <h2 id="categories-heading">Shop by category</h2>
        <ul className="category-grid">
          {CATEGORIES.map((category) => (
            <li key={category.slug}>
              <Link to={`/category/${category.slug}`} className="category-tile">
                <span className="category-tile__icon" aria-hidden="true">{category.emoji}</span>
                {category.name}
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

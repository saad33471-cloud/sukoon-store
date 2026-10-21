// A grid of product cards connected to the basket. Used on home, category and search pages.
import ProductCard from './ProductCard.jsx'
import { useBasket } from '../state/basketStore.js'

export default function ProductList({ products, label }) {
  const { items, add } = useBasket()
  return (
    <ul className="product-grid" aria-label={label}>
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard
            product={product}
            quantityInBasket={items[product.id] ?? 0}
            onAdd={() => add(product.id)}
          />
        </li>
      ))}
    </ul>
  )
}

// One category: breadcrumb, heading, "Showing 1–8 of 8", products, numbered pages.
// No filters yet: each category has at most 8 products, so filters would add choices without helping
// (strategy §2 allows up to 3–4 filters if the catalogue grows).
import { useParams, useSearchParams } from 'react-router-dom'
import { getCategory, productsInCategory } from '../data/catalogue.js'
import Breadcrumb from '../components/Breadcrumb.jsx'
import ProductList from '../components/ProductList.jsx'
import Pagination from '../components/Pagination.jsx'
import { paginate, PAGE_SIZE, DENSE_PAGE_SIZE } from '../utils/paginate.js'
import { useFeature } from '../design/designStore.js'
import NotFound from './NotFound.jsx'
import { usePageTitle } from '../hooks/usePageTitle.js'

export default function Category() {
  const { slug } = useParams()
  const [params] = useSearchParams()
  const category = getCategory(slug)
  const pageSize = useFeature('denseGrid') ? DENSE_PAGE_SIZE : PAGE_SIZE
  usePageTitle(category?.name ?? 'Page not found')

  if (!category) return <NotFound />

  const products = productsInCategory(slug)
  const { pageItems, currentPage, pageCount, from, to } = paginate(products, Number(params.get('page')) || 1, pageSize)

  return (
    <>
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: category.name }]} />
      <h1>
        <span aria-hidden="true">{category.emoji} </span>
        {category.name}
      </h1>
      <p className="result-count">
        Showing {from}–{to} of {products.length} products
      </p>

      <ProductList products={pageItems} label={category.name} />

      <Pagination
        currentPage={currentPage}
        pageCount={pageCount}
        makeHref={(page) => `/category/${slug}?page=${page}`}
      />
    </>
  )
}

// Forgiving product search (strategy §2: tolerant of typos and synonyms).
// - Matches product names, pack sizes, category names and keywords (incl. Roman Urdu: "chawal", "cheeni").
// - Accepts the start of a word ("bas" finds basmati).
// - Accepts small spelling mistakes ("basmti", "shampo").
// Every word typed must match something, so "red daal" narrows instead of widening.
import { PRODUCTS, CATEGORIES, getCategory } from '../data/catalogue.js'

function normalise(text) {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean)
}

// Number of single-letter edits to turn a into b (Levenshtein distance)
function editDistance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0]
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const temp = row[j]
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1))
      previous = temp
    }
  }
  return row[b.length]
}

// How well one typed word matches one product word: 3 exact, 2 start of word, 1 small typo, 0 none
function wordScore(typed, word) {
  if (typed === word) return 3
  if (typed.length >= 2 && word.startsWith(typed)) return 2
  if (typed.length >= 4) {
    const allowed = typed.length >= 7 ? 2 : 1
    if (editDistance(typed, word) <= allowed) return 1
  }
  return 0
}

// Each product's searchable words, worked out once.
// Category words are kept separate: "rice" should find rice, not everything in "Flour, rice and daal".
const INDEX = PRODUCTS.map((product) => {
  const own = normalise([product.name, product.size, ...product.keywords].join(' '))
  const category = normalise(getCategory(product.category)?.name ?? '')
  return { product, own: [...new Set(own)], withCategory: [...new Set([...own, ...category])] }
})

export function searchProducts(query) {
  const typedWords = normalise(query)
  if (typedWords.length === 0) return []

  // First try the products' own words; only if nothing matches, also allow category names
  const direct = rankMatches(typedWords, 'own')
  return direct.length > 0 ? direct : rankMatches(typedWords, 'withCategory')
}

function rankMatches(typedWords, field) {
  const results = []
  for (const entry of INDEX) {
    const { product } = entry
    const words = entry[field]
    let total = 0
    let everyWordMatched = true
    for (const typed of typedWords) {
      const best = Math.max(...words.map((w) => wordScore(typed, w)))
      if (best === 0) {
        everyWordMatched = false
        break
      }
      total += best
    }
    if (everyWordMatched) results.push({ product, score: total })
  }

  return results
    .sort((a, b) => b.score - a.score || a.product.name.localeCompare(b.product.name))
    .map((r) => r.product)
}

// Up to 5 suggestions shown while typing (strategy §2)
export function suggestProducts(query, limit = 5) {
  return query.trim().length < 2 ? [] : searchProducts(query).slice(0, limit)
}

// Categories whose name matches the search ("cleaning" -> Cleaning and laundry),
// shown as a shortcut above the results rather than mixed into them.
export function matchCategories(query) {
  const typedWords = normalise(query).filter((w) => !['and', 'the'].includes(w))
  if (typedWords.length === 0) return []
  return CATEGORIES.filter((category) => {
    const words = normalise(category.name)
    return typedWords.every((typed) => words.some((w) => wordScore(typed, w) >= 2))
  })
}

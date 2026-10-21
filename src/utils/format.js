// Shared formatting so every price on the site looks exactly the same (consistency principle).

const numberFormat = new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 })

// 1250 -> "Rs 1,250". Whole rupees only: paisa is not used in everyday prices.
export function formatPrice(rupees) {
  return `Rs ${numberFormat.format(Math.round(rupees))}`
}

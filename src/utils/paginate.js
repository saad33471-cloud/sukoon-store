// Which slice of a list to show on a numbered page (used with <Pagination>)
export const PAGE_SIZE = 8 // strategy §2: 6–8 products per page
export const DENSE_PAGE_SIZE = 20 // conventional baseline

export function paginate(list, page, size = PAGE_SIZE) {
  const pageCount = Math.max(1, Math.ceil(list.length / size))
  const current = Math.min(Math.max(1, page), pageCount)
  const start = (current - 1) * size
  return {
    pageItems: list.slice(start, start + size),
    currentPage: current,
    pageCount,
    from: list.length === 0 ? 0 : start + 1,
    to: Math.min(start + size, list.length),
  }
}

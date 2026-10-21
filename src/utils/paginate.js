// Which slice of a list to show on a numbered page (used with <Pagination>)
export const PAGE_SIZE = 8 // strategy §2: 6–8 products per page

export function paginate(list, page) {
  const pageCount = Math.max(1, Math.ceil(list.length / PAGE_SIZE))
  const current = Math.min(Math.max(1, page), pageCount)
  const start = (current - 1) * PAGE_SIZE
  return {
    pageItems: list.slice(start, start + PAGE_SIZE),
    currentPage: current,
    pageCount,
    from: list.length === 0 ? 0 : start + 1,
    to: Math.min(start + PAGE_SIZE, list.length),
  }
}

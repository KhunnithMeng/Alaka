/** Page numbers to show, with null for a gap: 1 … 4 5 6 … 20 */
export function pageItems(page: number, pageCount: number): (number | null)[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, index) => index + 1)
  const pages = [1, page - 1, page, page + 1, pageCount].filter(
    (item, index, list) => item >= 1 && item <= pageCount && list.indexOf(item) === index,
  )
  return pages.flatMap((item, index) => {
    const previous = pages[index - 1]
    return previous !== undefined && item - previous > 1 ? [null, item] : [item]
  })
}

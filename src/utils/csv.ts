const isNumber = (text: string) => /^-?\d+(\.\d+)?%?$/.test(text)

function toCell(text: string) {
  // Spreadsheets run text that starts with these characters as a formula. A leading
  // apostrophe makes them show it as text instead.
  const safe = /^[=+\-@\t\r]/.test(text) && !isNumber(text) ? `'${text}` : text
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe
}

/** Turns rows into CSV text. The first row is the header. */
export const toCsv = (rows: readonly (readonly string[])[]) =>
  rows.map((row) => row.map(toCell).join(',')).join('\r\n')

/** Saves CSV text as a file on the user's device. */
export function downloadCsv(name: string, csv: string) {
  // The byte order mark tells Excel that the file is UTF-8, so Khmer text stays readable
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  // Later, because some browsers start reading the file after the click
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

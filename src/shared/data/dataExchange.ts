export type CsvRow = Record<string, string>

/** Parses a CSV document with quoted-field support into header-keyed rows. */
export function parseCsv(text: string): CsvRow[] {
  const rows: string[][] = []
  let field = ''
  let row: string[] = []
  let quoted = false
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index]
    if (quoted) {
      if (character === '"' && text[index + 1] === '"') { field += '"'; index += 1 }
      else if (character === '"') quoted = false
      else field += character
      continue
    }
    if (character === '"') { quoted = true; continue }
    if (character === ',') { row.push(field); field = ''; continue }
    if (character === '\r') continue
    if (character === '\n') { row.push(field); rows.push(row); field = ''; row = []; continue }
    field += character
  }
  if (field.length > 0 || row.length > 0) { row.push(field); rows.push(row) }
  const [headers, ...body] = rows.filter((entry) => entry.some((value) => value.trim().length > 0))
  if (!headers) return []
  return body.map((entry) => Object.fromEntries(headers.map((header, column) => [header.trim(), (entry[column] ?? '').trim()])))
}

/** Serialises rows into a CSV document using the supplied column order. */
export function toCsv(headers: string[], rows: Array<Record<string, unknown>>): string {
  const escape = (value: unknown) => {
    const text = value === undefined || value === null ? '' : String(value)
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
  }
  return [headers.join(','), ...rows.map((row) => headers.map((header) => escape(row[header])).join(','))].join('\n')
}

/** Triggers a client-side download and releases the temporary object URL. */
export function downloadTextFile(filename: string, contents: string, mimeType: string): void {
  const url = URL.createObjectURL(new Blob([contents], { type: mimeType }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

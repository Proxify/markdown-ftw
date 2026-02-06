import * as XLSX from 'xlsx'

export function xlsxToMarkdown(buffer: ArrayBuffer): string {
  const workbook = XLSX.read(buffer, { type: 'array' })
  const sections: string[] = []

  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName]
    const data: (string | number | boolean | null)[][] = XLSX.utils.sheet_to_json(sheet, {
      header: 1,
      defval: '',
    })

    if (data.length === 0) continue

    // Sheet name as heading (skip if only one sheet with default name)
    if (workbook.SheetNames.length > 1 || sheetName !== 'Sheet1') {
      sections.push(`## ${sheetName}`)
    }

    // Find actual column count (skip trailing empty cols)
    const colCount = Math.max(...data.map((row) => {
      let last = row.length - 1
      while (last >= 0 && (row[last] === '' || row[last] === null)) last--
      return last + 1
    }))

    if (colCount <= 0) continue

    // Normalize rows
    const rows = data.map((row) =>
      Array.from({ length: colCount }, (_, i) => String(row[i] ?? ''))
    )

    // Filter out completely empty rows
    const nonEmptyRows = rows.filter((row) => row.some((cell) => cell.trim() !== ''))
    if (nonEmptyRows.length === 0) continue

    // Calculate column widths
    const colWidths = Array(colCount).fill(3)
    for (const row of nonEmptyRows) {
      for (let i = 0; i < colCount; i++) {
        colWidths[i] = Math.max(colWidths[i], row[i].length)
      }
    }

    // Build markdown table
    const lines: string[] = []

    // Header row
    const header = nonEmptyRows[0].map((cell, i) => cell.padEnd(colWidths[i])).join(' | ')
    lines.push(`| ${header} |`)

    // Separator
    const sep = colWidths.map((w: number) => '-'.repeat(w)).join(' | ')
    lines.push(`| ${sep} |`)

    // Data rows
    for (let r = 1; r < nonEmptyRows.length; r++) {
      const row = nonEmptyRows[r].map((cell, i) => cell.padEnd(colWidths[i])).join(' | ')
      lines.push(`| ${row} |`)
    }

    sections.push(lines.join('\n'))
  }

  return sections.join('\n\n')
}

import TurndownService from 'turndown'

const turndown = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced',
  bulletListMarker: '-',
  emDelimiter: '*',
  strongDelimiter: '**',
  hr: '---',
})

// GFM: strikethrough
turndown.addRule('strikethrough', {
  filter: ['del', 's'],
  replacement: (content) => `~~${content}~~`,
})

// GFM: tables
turndown.addRule('table', {
  filter: 'table',
  replacement: (_content, node) => {
    const table = node as HTMLTableElement
    const rows: string[][] = []

    table.querySelectorAll('tr').forEach((tr) => {
      const cells: string[] = []
      tr.querySelectorAll('th, td').forEach((cell) => {
        cells.push(cell.textContent?.trim() || '')
      })
      rows.push(cells)
    })

    if (rows.length === 0) return ''

    const colCount = Math.max(...rows.map((r) => r.length))
    const colWidths: number[] = Array(colCount).fill(3)

    for (const row of rows) {
      for (let i = 0; i < row.length; i++) {
        colWidths[i] = Math.max(colWidths[i], row[i].length)
      }
    }

    const lines: string[] = []
    rows.forEach((row, idx) => {
      const padded = row.map((cell, i) => cell.padEnd(colWidths[i])).join(' | ')
      lines.push(`| ${padded} |`)
      if (idx === 0) {
        const sep = colWidths.map((w) => '-'.repeat(w)).join(' | ')
        lines.push(`| ${sep} |`)
      }
    })

    return '\n\n' + lines.join('\n') + '\n\n'
  },
})

// Task lists
turndown.addRule('taskListItem', {
  filter: (node) => {
    return (
      node.nodeName === 'LI' &&
      node.querySelector('input[type="checkbox"]') !== null
    )
  },
  replacement: (content, node) => {
    const checkbox = (node as HTMLElement).querySelector('input[type="checkbox"]') as HTMLInputElement
    const checked = checkbox?.checked ? 'x' : ' '
    const text = content.replace(/^\s*\[.\]\s*/, '').trim()
    return `- [${checked}] ${text}\n`
  },
})

export function htmlToMarkdown(html: string): string {
  // If it's a full HTML document, extract body
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)
  const content = bodyMatch ? bodyMatch[1] : html

  return turndown.turndown(content).trim()
}

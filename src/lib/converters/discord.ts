import type { ExportOptions, ConversionResult } from '@/types'

/**
 * Convert standard markdown to Discord-compatible markdown.
 * 
 * Differences from standard markdown:
 * - Tables → formatted code blocks (Discord doesn't render tables)
 * - Images → plain URLs (no image syntax)
 * - Task lists → regular list items with ✅/⬜ emoji
 * - Math → stripped to plain text
 * - Frontmatter → removed entirely
 * - Horizontal rules → Discord-friendly separator
 * - Links stay as [text](url) — Discord supports masked links
 */
/**
 * Convert markdown to Discord-compatible markdown string.
 * Exported separately for the live preview feature.
 */
export function convertToDiscordString(markdown: string): string {
  let output = markdown

  // Strip YAML/TOML frontmatter
  output = output.replace(/^---\n[\s\S]*?\n---\n?/, '')
  output = output.replace(/^\+\+\+\n[\s\S]*?\n\+\+\+\n?/, '')

  // Convert task lists to emoji
  output = output.replace(/^(\s*)- \[x\]/gm, '$1- ✅')
  output = output.replace(/^(\s*)- \[ \]/gm, '$1- ⬜')

  // Convert images to just URLs (or alt text + URL)
  output = output.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, url) => {
    return alt ? `${alt}: ${url}` : url
  })

  // Convert tables to code blocks
  output = convertTablesToCodeBlocks(output)

  // Strip block math ($$...$$) to plain text in code blocks
  output = output.replace(/\$\$\n?([\s\S]*?)\n?\$\$/g, (_, math) => {
    return '```\n' + math.trim() + '\n```'
  })

  // Strip inline math ($...$) to inline code
  output = output.replace(/\$([^$\n]+)\$/g, '`$1`')

  // Convert horizontal rules to Discord-friendly separator
  output = output.replace(/^(-{3,}|_{3,}|\*{3,})$/gm, '─'.repeat(30))

  // Clean up excessive blank lines (Discord collapses them anyway)
  output = output.replace(/\n{4,}/g, '\n\n\n')

  return output
}

export async function convertToDiscord(
  markdown: string,
  options: Partial<ExportOptions> = {}
): Promise<ConversionResult> {
  const filename = options.filename || 'document.md'

  try {
    const output = convertToDiscordString(markdown)
    const blob = new Blob([output], { type: 'text/markdown' })

    return {
      success: true,
      blob,
      filename,
      format: 'html', // reuse format type, actual content is .md
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Discord conversion failed',
      filename,
      format: 'html',
    }
  }
}

/**
 * Convert markdown tables to fixed-width code blocks that look
 * good in Discord's monospace rendering.
 */
function convertTablesToCodeBlocks(markdown: string): string {
  const lines = markdown.split('\n')
  const result: string[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i].trim()

    // Detect table start
    if (line.startsWith('|') && line.endsWith('|')) {
      const tableLines: string[] = [line]
      i++

      // Collect all table rows
      while (i < lines.length && lines[i].trim().startsWith('|') && lines[i].trim().endsWith('|')) {
        tableLines.push(lines[i].trim())
        i++
      }

      // Parse table
      if (tableLines.length >= 2) {
        const rows = tableLines
          .filter(l => !/^\|[\s:-]+\|$/.test(l.replace(/\|/g, '|').replace(/[-:]/g, '-')))
          .filter(l => !isSeparatorRow(l))
          .map(l =>
            l.split('|').slice(1, -1).map(c => c.trim())
          )

        if (rows.length > 0) {
          // Calculate column widths
          const colCount = rows[0].length
          const colWidths: number[] = []
          for (let c = 0; c < colCount; c++) {
            colWidths[c] = Math.max(...rows.map(r => (r[c] || '').length), 3)
          }

          // Build formatted table
          result.push('```')

          rows.forEach((row, rowIdx) => {
            const formatted = row
              .map((cell, c) => cell.padEnd(colWidths[c]))
              .join(' │ ')
            result.push(formatted)

            // Add separator after header
            if (rowIdx === 0) {
              const sep = colWidths.map(w => '─'.repeat(w)).join('─┼─')
              result.push(sep)
            }
          })

          result.push('```')
        }
      }
      continue
    }

    result.push(lines[i])
    i++
  }

  return result.join('\n')
}

function isSeparatorRow(line: string): boolean {
  const cells = line.split('|').slice(1, -1)
  return cells.every(c => /^\s*:?-{3,}:?\s*$/.test(c))
}

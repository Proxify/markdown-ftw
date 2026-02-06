import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import remarkFrontmatter from 'remark-frontmatter'
import remarkRehype from 'remark-rehype'
import rehypeStringify from 'rehype-stringify'
import rehypeHighlight from 'rehype-highlight'
import rehypeKatex from 'rehype-katex'
import rehypeRaw from 'rehype-raw'

/**
 * Core markdown processor using unified/remark/rehype pipeline.
 * Supports full CommonMark + GFM + math + frontmatter.
 */
export function createProcessor() {
  return unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkMath)
    .use(remarkFrontmatter, ['yaml', 'toml'])
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(rehypeHighlight, { detect: true })
    .use(rehypeKatex)
    .use(rehypeStringify)
}

/**
 * Convert markdown string to HTML string.
 */
export async function markdownToHtml(markdown: string): Promise<string> {
  const processor = createProcessor()
  const result = await processor.process(markdown)
  return String(result)
}

/**
 * Parse markdown and extract table data for Excel export.
 */
export function extractTables(markdown: string): Array<{ headers: string[]; rows: string[][] }> {
  const tables: Array<{ headers: string[]; rows: string[][] }> = []
  const lines = markdown.split('\n')
  
  let i = 0
  while (i < lines.length) {
    const line = lines[i].trim()
    
    // Detect table start: line with pipes
    if (line.startsWith('|') && line.endsWith('|')) {
      const headers = parsePipeRow(line)
      
      // Check for separator row
      if (i + 1 < lines.length && isSeparatorRow(lines[i + 1].trim())) {
        i += 2 // Skip header + separator
        const rows: string[][] = []
        
        while (i < lines.length) {
          const rowLine = lines[i].trim()
          if (rowLine.startsWith('|') && rowLine.endsWith('|')) {
            rows.push(parsePipeRow(rowLine))
            i++
          } else {
            break
          }
        }
        
        tables.push({ headers, rows })
        continue
      }
    }
    i++
  }
  
  return tables
}

function parsePipeRow(line: string): string[] {
  return line
    .split('|')
    .slice(1, -1) // Remove leading/trailing empty from pipes
    .map(cell => cell.trim())
}

function isSeparatorRow(line: string): boolean {
  if (!line.startsWith('|') || !line.endsWith('|')) return false
  const cells = parsePipeRow(line)
  return cells.every(cell => /^:?-{3,}:?$/.test(cell))
}

/**
 * Extract headings for table of contents
 */
export function extractHeadings(markdown: string): Array<{ level: number; text: string; id: string }> {
  const headings: Array<{ level: number; text: string; id: string }> = []
  const lines = markdown.split('\n')
  
  for (const line of lines) {
    const match = line.match(/^(#{1,6})\s+(.+)$/)
    if (match) {
      const level = match[1].length
      const text = match[2].replace(/[*_`~\[\]]/g, '') // Strip inline formatting
      const id = text
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-')
      headings.push({ level, text, id })
    }
  }
  
  return headings
}

/**
 * Count words in markdown (excluding syntax)
 */
export function countWords(markdown: string): number {
  // Strip code blocks
  let text = markdown.replace(/```[\s\S]*?```/g, '')
  // Strip inline code
  text = text.replace(/`[^`]+`/g, '')
  // Strip markdown syntax
  text = text.replace(/[#*_~\[\]()>|`-]/g, ' ')
  // Strip URLs
  text = text.replace(/https?:\/\/\S+/g, '')
  // Count words
  const words = text.trim().split(/\s+/).filter(w => w.length > 0)
  return words.length
}

/**
 * Count characters
 */
export function countChars(markdown: string): number {
  return markdown.length
}

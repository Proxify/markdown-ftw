/**
 * Extract text from a PDF file and convert to markdown.
 * Uses pdfjs-dist for client-side parsing.
 */
export async function pdfToMarkdown(buffer: ArrayBuffer): Promise<string> {
  // Dynamic import to avoid SSR issues — pdfjs-dist is browser-only
  const pdfjsLib = await import('pdfjs-dist')

  // Set worker source
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`

  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise
  const sections: string[] = []

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i)
    const textContent = await page.getTextContent()

    const lines: string[] = []
    let lastY: number | null = null
    let currentLine = ''

    for (const item of textContent.items) {
      if (!('str' in item)) continue

      const text = item.str
      const y = Math.round(item.transform[5]) // Y position
      const fontSize = Math.round(item.transform[0]) // Approximate font size

      if (lastY !== null && Math.abs(y - lastY) > 2) {
        // New line (Y changed)
        if (currentLine.trim()) {
          lines.push(formatLine(currentLine.trim(), fontSize))
        }
        currentLine = text
      } else {
        // Same line — check if we need a space
        if (currentLine && text && !currentLine.endsWith(' ') && !text.startsWith(' ')) {
          currentLine += ' '
        }
        currentLine += text
      }
      lastY = y
    }

    // Don't forget the last line
    if (currentLine.trim()) {
      lines.push(currentLine.trim())
    }

    if (lines.length > 0) {
      if (pdf.numPages > 1) {
        sections.push(`<!-- Page ${i} -->`)
      }
      sections.push(lines.join('\n'))
    }
  }

  let result = sections.join('\n\n')

  // Post-processing: merge broken paragraphs
  // Lines ending without punctuation followed by lowercase are likely continuations
  result = result.replace(/([a-z,])\n([a-z])/g, '$1 $2')

  return result.trim()
}

/**
 * Attempt to detect headings based on font size.
 * Larger text → heading, normal text → paragraph.
 */
function formatLine(text: string, fontSize: number): string {
  // These thresholds are rough — PDFs vary wildly
  if (fontSize >= 24) return `# ${text}`
  if (fontSize >= 18) return `## ${text}`
  if (fontSize >= 14) return `### ${text}`
  return text
}

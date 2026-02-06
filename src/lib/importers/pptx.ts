import JSZip from 'jszip'

/**
 * Extract text from a PPTX file and convert to markdown.
 * Each slide becomes a section with a heading.
 */
export async function pptxToMarkdown(buffer: ArrayBuffer): Promise<string> {
  const zip = await JSZip.loadAsync(buffer)
  const sections: string[] = []

  // Get slide count from content types or by listing slide files
  const slideFiles: string[] = []
  zip.forEach((path) => {
    const match = path.match(/^ppt\/slides\/slide(\d+)\.xml$/)
    if (match) slideFiles.push(path)
  })

  // Sort by slide number
  slideFiles.sort((a, b) => {
    const numA = parseInt(a.match(/slide(\d+)/)?.[1] || '0')
    const numB = parseInt(b.match(/slide(\d+)/)?.[1] || '0')
    return numA - numB
  })

  for (let i = 0; i < slideFiles.length; i++) {
    const file = zip.file(slideFiles[i])
    if (!file) continue

    const xml = await file.async('string')
    const texts = extractTextsFromSlideXml(xml)

    if (texts.length === 0) continue

    const slideNum = i + 1
    const slideTitle = texts[0] || `Slide ${slideNum}`
    const body = texts.slice(1)

    sections.push(`## Slide ${slideNum}: ${slideTitle}`)

    if (body.length > 0) {
      // Check if body items look like bullet points
      for (const text of body) {
        if (text.trim()) {
          sections.push(`- ${text.trim()}`)
        }
      }
    }

    sections.push('') // Blank line between slides
  }

  // Also try to get speaker notes
  const notesSections: string[] = []
  for (let i = 0; i < slideFiles.length; i++) {
    const noteFile = zip.file(`ppt/notesSlides/notesSlide${i + 1}.xml`)
    if (!noteFile) continue

    const xml = await noteFile.async('string')
    const texts = extractTextsFromSlideXml(xml)
    const filtered = texts.filter(
      (t) => t.trim() && !t.match(/^\d+$/) // Filter out slide numbers
    )

    if (filtered.length > 0) {
      notesSections.push(`### Slide ${i + 1} Notes`)
      notesSections.push(filtered.join('\n'))
      notesSections.push('')
    }
  }

  let result = sections.join('\n')

  if (notesSections.length > 0) {
    result += '\n\n---\n\n## Speaker Notes\n\n' + notesSections.join('\n')
  }

  return result.trim()
}

/**
 * Extract text content from PowerPoint slide XML.
 * Text lives in <a:t> elements within <a:p> (paragraph) groups.
 */
function extractTextsFromSlideXml(xml: string): string[] {
  const paragraphs: string[] = []

  // Split by paragraph elements <a:p>
  const pMatches = xml.match(/<a:p\b[^>]*>[\s\S]*?<\/a:p>/g) || []

  for (const p of pMatches) {
    // Extract all <a:t> text within this paragraph
    const textParts: string[] = []
    const tMatches = p.match(/<a:t>([\s\S]*?)<\/a:t>/g) || []

    for (const t of tMatches) {
      const text = t.replace(/<\/?a:t>/g, '').trim()
      if (text) textParts.push(text)
    }

    if (textParts.length > 0) {
      paragraphs.push(textParts.join(''))
    }
  }

  return paragraphs
}

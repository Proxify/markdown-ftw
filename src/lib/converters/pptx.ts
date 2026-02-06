import PptxGenJS from 'pptxgenjs'
import type { ExportOptions, ConversionResult } from '@/types'
import { extractHeadings, extractTables } from '@/lib/markdown/processor'

/**
 * Convert markdown to PPTX (PowerPoint) format.
 * Each heading becomes a slide. Content under headings becomes slide content.
 */
export async function convertToPptx(
  markdown: string,
  options: Partial<ExportOptions> = {}
): Promise<ConversionResult> {
  const filename = options.filename || 'presentation.pptx'

  try {
    const pptx = new PptxGenJS()
    pptx.author = 'MarkdownFTW'
    pptx.subject = 'Converted from Markdown'
    
    // Define slide master
    pptx.defineSlideMaster({
      title: 'MAIN',
      background: { color: 'FFFFFF' },
    })

    const sections = splitByHeadings(markdown)

    if (sections.length === 0) {
      // No headings — create a single slide with all content
      const slide = pptx.addSlide()
      slide.addText('Document', {
        x: 0.5,
        y: 0.3,
        w: 9,
        h: 0.8,
        fontSize: 32,
        bold: true,
        color: '1a1a2e',
        fontFace: 'Calibri',
      })
      slide.addText(markdown.substring(0, 2000), {
        x: 0.5,
        y: 1.3,
        w: 9,
        h: 5.5,
        fontSize: 14,
        color: '374151',
        fontFace: 'Calibri',
        valign: 'top',
        paraSpaceAfter: 8,
      })
    } else {
      // Title slide
      const titleSlide = pptx.addSlide()
      titleSlide.background = { color: '0f0f23' }
      titleSlide.addText(sections[0].title || 'Presentation', {
        x: 0.5,
        y: 2,
        w: 9,
        h: 2,
        fontSize: 44,
        bold: true,
        color: 'FFFFFF',
        fontFace: 'Calibri',
        align: 'center',
      })
      if (sections[0].content.trim()) {
        titleSlide.addText(sections[0].content.trim().substring(0, 200), {
          x: 1.5,
          y: 4.2,
          w: 7,
          h: 1,
          fontSize: 18,
          color: 'a5b4fc',
          fontFace: 'Calibri',
          align: 'center',
        })
      }

      // Content slides
      for (let i = 1; i < sections.length; i++) {
        const section = sections[i]
        const slide = pptx.addSlide()

        // Slide title
        slide.addText(section.title, {
          x: 0.5,
          y: 0.3,
          w: 9,
          h: 0.8,
          fontSize: 28,
          bold: true,
          color: '1a1a2e',
          fontFace: 'Calibri',
        })

        // Accent line under title
        slide.addShape(pptx.ShapeType.rect, {
          x: 0.5,
          y: 1.1,
          w: 2,
          h: 0.04,
          fill: { color: '7c3aed' },
        })

        // Content — detect bullets vs paragraphs
        const contentLines = section.content.trim().split('\n').filter(l => l.trim())
        const bullets = contentLines.filter(l => /^[-*+]\s/.test(l.trim()))

        if (bullets.length > contentLines.length / 2) {
          // Mostly bullet points
          const bulletTexts = contentLines.map(l => ({
            text: l.trim().replace(/^[-*+]\s/, ''),
            options: {
              bullet: { type: 'bullet' as const },
              fontSize: 16,
              color: '374151',
              paraSpaceBefore: 4,
              paraSpaceAfter: 4,
            },
          }))
          slide.addText(bulletTexts, {
            x: 0.5,
            y: 1.4,
            w: 9,
            h: 5,
            fontFace: 'Calibri',
            valign: 'top',
          })
        } else {
          // Paragraph content
          slide.addText(section.content.trim().substring(0, 1500), {
            x: 0.5,
            y: 1.4,
            w: 9,
            h: 5,
            fontSize: 16,
            color: '374151',
            fontFace: 'Calibri',
            valign: 'top',
            paraSpaceAfter: 8,
          })
        }

        // Check for tables in this section
        const tables = extractTables(section.content)
        if (tables.length > 0) {
          const table = tables[0]
          const tableData = [
            table.headers.map(h => ({
              text: h,
              options: { bold: true, color: 'FFFFFF', fill: { color: '7c3aed' } },
            })),
            ...table.rows.map(row =>
              row.map(cell => ({
                text: cell,
                options: { color: '374151' },
              }))
            ),
          ]

          slide.addTable(tableData, {
            x: 0.5,
            y: 3,
            w: 9,
            fontSize: 12,
            border: { pt: 1, color: 'E2E8F0' },
            colW: Array(table.headers.length).fill(9 / table.headers.length),
            autoPage: true,
          })
        }
      }
    }

    const blob = await pptx.write({ outputType: 'blob' }) as Blob

    return {
      success: true,
      blob,
      filename,
      format: 'pptx',
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'PowerPoint conversion failed',
      filename,
      format: 'pptx',
    }
  }
}

interface MarkdownSection {
  title: string
  level: number
  content: string
}

function splitByHeadings(markdown: string): MarkdownSection[] {
  const sections: MarkdownSection[] = []
  const lines = markdown.split('\n')
  let currentSection: MarkdownSection | null = null
  let contentLines: string[] = []

  for (const line of lines) {
    const headingMatch = line.match(/^(#{1,6})\s+(.+)$/)
    if (headingMatch) {
      // Save previous section
      if (currentSection) {
        currentSection.content = contentLines.join('\n')
        sections.push(currentSection)
      } else if (contentLines.length > 0) {
        // Content before first heading
        sections.push({
          title: '',
          level: 0,
          content: contentLines.join('\n'),
        })
      }

      currentSection = {
        title: headingMatch[2],
        level: headingMatch[1].length,
        content: '',
      }
      contentLines = []
    } else {
      contentLines.push(line)
    }
  }

  // Flush last section
  if (currentSection) {
    currentSection.content = contentLines.join('\n')
    sections.push(currentSection)
  } else if (contentLines.length > 0) {
    sections.push({
      title: '',
      level: 0,
      content: contentLines.join('\n'),
    })
  }

  return sections
}

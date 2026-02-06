import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  BorderStyle,
  ExternalHyperlink,
  ImageRun,
  NumberFormat,
  ShadingType,
  type IParagraphOptions,
  type IRunOptions,
} from 'docx'
import type { ExportOptions, ConversionResult } from '@/types'

/**
 * Convert markdown to DOCX (Word) format using the docx library.
 * All processing happens client-side.
 */
export async function convertToDocx(
  markdown: string,
  options: Partial<ExportOptions> = {}
): Promise<ConversionResult> {
  const filename = options.filename || 'document.docx'

  try {
    const elements = parseMarkdownToDocxElements(markdown)

    const doc = new Document({
      creator: 'MarkdownFTW',
      description: 'Converted from Markdown by MarkdownFTW',
      styles: {
        default: {
          document: {
            run: {
              font: options.fontFamily || 'Calibri',
              size: (options.fontSize || 11) * 2, // half-points
            },
          },
        },
        paragraphStyles: [
          {
            id: 'Code',
            name: 'Code',
            basedOn: 'Normal',
            run: {
              font: 'Consolas',
              size: 20,
              color: '7c3aed',
            },
            paragraph: {
              spacing: { before: 120, after: 120 },
            },
          },
        ],
      },
      numbering: {
        config: [
          {
            reference: 'ordered-list',
            levels: [
              {
                level: 0,
                format: NumberFormat.DECIMAL,
                text: '%1.',
                alignment: AlignmentType.START,
              },
            ],
          },
        ],
      },
      sections: [
        {
          properties: {
            page: {
              margin: {
                top: 1440,
                right: 1440,
                bottom: 1440,
                left: 1440,
              },
            },
          },
          children: elements,
        },
      ],
    })

    const blob = await Packer.toBlob(doc)

    return {
      success: true,
      blob,
      filename,
      format: 'docx',
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'DOCX conversion failed',
      filename,
      format: 'docx',
    }
  }
}

type DocxChild = Paragraph | Table

function parseMarkdownToDocxElements(markdown: string): DocxChild[] {
  const elements: DocxChild[] = []
  const lines = markdown.split('\n')
  let i = 0
  let inCodeBlock = false
  let codeBlockContent: string[] = []
  let inBlockquote = false
  let blockquoteContent: string[] = []

  while (i < lines.length) {
    const line = lines[i]
    const trimmed = line.trim()

    // Code blocks
    if (trimmed.startsWith('```')) {
      if (inCodeBlock) {
        // End code block
        elements.push(createCodeBlock(codeBlockContent.join('\n')))
        codeBlockContent = []
        inCodeBlock = false
        i++
        continue
      } else {
        // Start code block
        inCodeBlock = true
        i++
        continue
      }
    }

    if (inCodeBlock) {
      codeBlockContent.push(line)
      i++
      continue
    }

    // Empty line
    if (trimmed === '') {
      if (inBlockquote) {
        elements.push(createBlockquote(blockquoteContent.join('\n')))
        blockquoteContent = []
        inBlockquote = false
      }
      i++
      continue
    }

    // Blockquotes
    if (trimmed.startsWith('>')) {
      inBlockquote = true
      blockquoteContent.push(trimmed.replace(/^>\s*/, ''))
      i++
      continue
    } else if (inBlockquote) {
      elements.push(createBlockquote(blockquoteContent.join('\n')))
      blockquoteContent = []
      inBlockquote = false
    }

    // Headings
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/)
    if (headingMatch) {
      const level = headingMatch[1].length
      const text = headingMatch[2]
      elements.push(createHeading(text, level))
      i++
      continue
    }

    // Horizontal rule
    if (/^(-{3,}|_{3,}|\*{3,})$/.test(trimmed)) {
      elements.push(
        new Paragraph({
          border: {
            bottom: { style: BorderStyle.SINGLE, size: 6, color: 'cccccc' },
          },
          spacing: { before: 240, after: 240 },
        })
      )
      i++
      continue
    }

    // Tables
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      const tableLines: string[] = [trimmed]
      i++
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i].trim())
        i++
      }
      const table = createTable(tableLines)
      if (table) elements.push(table)
      continue
    }

    // Unordered lists
    if (/^[-*+]\s/.test(trimmed)) {
      const listItems: string[] = []
      while (i < lines.length && /^[-*+]\s/.test(lines[i].trim())) {
        listItems.push(lines[i].trim().replace(/^[-*+]\s/, ''))
        i++
      }
      listItems.forEach(item => {
        elements.push(
          new Paragraph({
            bullet: { level: 0 },
            children: parseInlineFormatting(item),
            spacing: { after: 80 },
          })
        )
      })
      continue
    }

    // Ordered lists
    if (/^\d+\.\s/.test(trimmed)) {
      const listItems: string[] = []
      while (i < lines.length && /^\d+\.\s/.test(lines[i].trim())) {
        listItems.push(lines[i].trim().replace(/^\d+\.\s/, ''))
        i++
      }
      listItems.forEach(item => {
        elements.push(
          new Paragraph({
            numbering: { reference: 'ordered-list', level: 0 },
            children: parseInlineFormatting(item),
            spacing: { after: 80 },
          })
        )
      })
      continue
    }

    // Regular paragraph
    elements.push(
      new Paragraph({
        children: parseInlineFormatting(trimmed),
        spacing: { after: 160 },
      })
    )
    i++
  }

  // Flush remaining content
  if (inCodeBlock && codeBlockContent.length > 0) {
    elements.push(createCodeBlock(codeBlockContent.join('\n')))
  }
  if (inBlockquote && blockquoteContent.length > 0) {
    elements.push(createBlockquote(blockquoteContent.join('\n')))
  }

  return elements
}

function createHeading(text: string, level: number): Paragraph {
  const headingMap: Record<number, (typeof HeadingLevel)[keyof typeof HeadingLevel]> = {
    1: HeadingLevel.HEADING_1,
    2: HeadingLevel.HEADING_2,
    3: HeadingLevel.HEADING_3,
    4: HeadingLevel.HEADING_4,
    5: HeadingLevel.HEADING_5,
    6: HeadingLevel.HEADING_6,
  }

  const sizeMap: Record<number, number> = {
    1: 56,
    2: 44,
    3: 36,
    4: 28,
    5: 24,
    6: 22,
  }

  return new Paragraph({
    heading: headingMap[level] || HeadingLevel.HEADING_1,
    children: [
      new TextRun({
        text: text.replace(/[*_`~]/g, ''),
        bold: true,
        size: sizeMap[level] || 22,
        color: '1a1a2e',
      }),
    ],
    spacing: { before: 320, after: 160 },
  })
}

function createCodeBlock(code: string): Paragraph {
  return new Paragraph({
    children: [
      new TextRun({
        text: code,
        font: 'Consolas',
        size: 20,
        color: '374151',
      }),
    ],
    shading: {
      type: ShadingType.SOLID,
      color: 'f1f5f9',
    },
    spacing: { before: 200, after: 200 },
  })
}

function createBlockquote(text: string): Paragraph {
  return new Paragraph({
    children: [
      new TextRun({
        text,
        italics: true,
        color: '6b7280',
      }),
    ],
    indent: { left: 720 },
    border: {
      left: { style: BorderStyle.SINGLE, size: 12, color: '7c3aed' },
    },
    spacing: { before: 160, after: 160 },
  })
}

function createTable(lines: string[]): Table | null {
  if (lines.length < 2) return null

  const parseRow = (line: string) =>
    line
      .split('|')
      .slice(1, -1)
      .map(c => c.trim())

  const headers = parseRow(lines[0])
  // Skip separator row
  const dataRows = lines.slice(2).map(parseRow)

  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map(
      h =>
        new TableCell({
          children: [
            new Paragraph({
              children: [new TextRun({ text: h, bold: true, color: '1a1a2e' })],
            }),
          ],
          shading: { type: ShadingType.SOLID, color: 'f1f5f9' },
          width: { size: Math.floor(100 / headers.length), type: WidthType.PERCENTAGE },
        })
    ),
  })

  const bodyRows = dataRows.map(
    row =>
      new TableRow({
        children: row.map(
          cell =>
            new TableCell({
              children: [
                new Paragraph({
                  children: parseInlineFormatting(cell),
                }),
              ],
              width: { size: Math.floor(100 / headers.length), type: WidthType.PERCENTAGE },
            })
        ),
      })
  )

  return new Table({
    rows: [headerRow, ...bodyRows],
    width: { size: 100, type: WidthType.PERCENTAGE },
  })
}

function parseInlineFormatting(text: string): TextRun[] {
  const runs: TextRun[] = []
  // Simple pattern-based inline parsing
  const regex = /(\*\*\*(.+?)\*\*\*|\*\*(.+?)\*\*|\*(.+?)\*|__(.+?)__|_(.+?)_|~~(.+?)~~|`(.+?)`|\[(.+?)\]\((.+?)\)|([^*_~`\[]+))/g
  let match

  while ((match = regex.exec(text)) !== null) {
    if (match[2]) {
      // Bold + italic ***text***
      runs.push(new TextRun({ text: match[2], bold: true, italics: true }))
    } else if (match[3]) {
      // Bold **text**
      runs.push(new TextRun({ text: match[3], bold: true }))
    } else if (match[4]) {
      // Italic *text*
      runs.push(new TextRun({ text: match[4], italics: true }))
    } else if (match[5]) {
      // Bold __text__
      runs.push(new TextRun({ text: match[5], bold: true }))
    } else if (match[6]) {
      // Italic _text_
      runs.push(new TextRun({ text: match[6], italics: true }))
    } else if (match[7]) {
      // Strikethrough ~~text~~
      runs.push(new TextRun({ text: match[7], strike: true }))
    } else if (match[8]) {
      // Inline code `text`
      runs.push(new TextRun({ text: match[8], font: 'Consolas', color: '7c3aed', size: 20 }))
    } else if (match[9] && match[10]) {
      // Link [text](url)
      runs.push(new TextRun({ text: match[9], color: '7c3aed', underline: {} }))
    } else if (match[11]) {
      // Plain text
      runs.push(new TextRun({ text: match[11] }))
    }
  }

  if (runs.length === 0) {
    runs.push(new TextRun({ text }))
  }

  return runs
}

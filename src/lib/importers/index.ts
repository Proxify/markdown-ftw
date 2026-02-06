import { htmlToMarkdown } from './html'
import { docxToMarkdown } from './docx'
import { xlsxToMarkdown } from './xlsx'
import { pptxToMarkdown } from './pptx'
import { pdfToMarkdown } from './pdf'

export type ImportFormat = 'html' | 'docx' | 'xlsx' | 'pptx' | 'pdf' | 'md'

const EXTENSION_MAP: Record<string, ImportFormat> = {
  '.html': 'html',
  '.htm': 'html',
  '.docx': 'docx',
  '.xlsx': 'xlsx',
  '.xls': 'xlsx',
  '.pptx': 'pptx',
  '.pdf': 'pdf',
  '.md': 'md',
  '.markdown': 'md',
  '.txt': 'md', // treat plain text as markdown
}

const MIME_MAP: Record<string, ImportFormat> = {
  'text/html': 'html',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
  'application/vnd.ms-excel': 'xlsx',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
  'application/pdf': 'pdf',
  'text/markdown': 'md',
  'text/plain': 'md',
}

export function detectFormat(file: File): ImportFormat | null {
  // Try extension first
  const ext = '.' + file.name.split('.').pop()?.toLowerCase()
  if (ext && EXTENSION_MAP[ext]) return EXTENSION_MAP[ext]

  // Fall back to MIME type
  if (MIME_MAP[file.type]) return MIME_MAP[file.type]

  return null
}

export function getSupportedExtensions(): string[] {
  return Object.keys(EXTENSION_MAP)
}

export function getAcceptString(): string {
  return [
    ...Object.keys(EXTENSION_MAP),
    ...Object.keys(MIME_MAP),
  ].join(',')
}

export async function importFile(file: File): Promise<{ markdown: string; format: ImportFormat }> {
  const format = detectFormat(file)

  if (!format) {
    throw new Error(`Unsupported file type: ${file.name}`)
  }

  let markdown: string

  switch (format) {
    case 'md': {
      markdown = await file.text()
      break
    }
    case 'html': {
      const text = await file.text()
      markdown = htmlToMarkdown(text)
      break
    }
    case 'docx': {
      const buffer = await file.arrayBuffer()
      markdown = await docxToMarkdown(buffer)
      break
    }
    case 'xlsx': {
      const buffer = await file.arrayBuffer()
      markdown = xlsxToMarkdown(buffer)
      break
    }
    case 'pptx': {
      const buffer = await file.arrayBuffer()
      markdown = await pptxToMarkdown(buffer)
      break
    }
    case 'pdf': {
      const buffer = await file.arrayBuffer()
      markdown = await pdfToMarkdown(buffer)
      break
    }
    default:
      throw new Error(`No importer for format: ${format}`)
  }

  return { markdown, format }
}

export const FORMAT_LABELS: Record<ImportFormat, string> = {
  html: 'HTML',
  docx: 'Word',
  xlsx: 'Excel',
  pptx: 'PowerPoint',
  pdf: 'PDF',
  md: 'Markdown',
}

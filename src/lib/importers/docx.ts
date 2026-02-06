import mammoth from 'mammoth'
import { htmlToMarkdown } from './html'

export async function docxToMarkdown(buffer: ArrayBuffer): Promise<string> {
  const result = await mammoth.convertToHtml({ arrayBuffer: buffer })

  if (result.messages.length > 0) {
    console.warn('DOCX import warnings:', result.messages)
  }

  return htmlToMarkdown(result.value)
}

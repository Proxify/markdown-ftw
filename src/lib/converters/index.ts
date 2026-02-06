export { convertToPdf } from './pdf'
export { convertToDocx } from './docx'
export { convertToXlsx } from './xlsx'
export { convertToPptx } from './pptx'
export { convertToHtml } from './html'

import type { ExportFormat, ExportOptions, ConversionResult } from '@/types'
import { convertToPdf } from './pdf'
import { convertToDocx } from './docx'
import { convertToXlsx } from './xlsx'
import { convertToPptx } from './pptx'
import { convertToHtml } from './html'

/**
 * Universal converter — routes to the appropriate format handler.
 */
export async function convert(
  markdown: string,
  format: ExportFormat,
  options: Partial<ExportOptions> = {}
): Promise<ConversionResult> {
  const converters: Record<ExportFormat, (md: string, opts: Partial<ExportOptions>) => Promise<ConversionResult>> = {
    pdf: convertToPdf,
    docx: convertToDocx,
    xlsx: convertToXlsx,
    pptx: convertToPptx,
    html: convertToHtml,
  }

  const converter = converters[format]
  if (!converter) {
    return {
      success: false,
      error: `Unsupported format: ${format}`,
      filename: `document.${format}`,
      format,
    }
  }

  return converter(markdown, options)
}

/**
 * Trigger browser download of a conversion result.
 */
export function downloadResult(result: ConversionResult): void {
  if (!result.success || !result.blob) return

  const url = URL.createObjectURL(result.blob)
  const link = document.createElement('a')
  link.href = url
  link.download = result.filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  
  // Clean up blob URL after a delay
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}

/**
 * Format metadata for UI display
 */
export const FORMAT_INFO: Record<ExportFormat, { label: string; icon: string; description: string; extension: string; mimeType: string }> = {
  pdf: {
    label: 'PDF',
    icon: 'FileText',
    description: 'Portable Document Format — universal, print-ready',
    extension: '.pdf',
    mimeType: 'application/pdf',
  },
  docx: {
    label: 'Word',
    icon: 'FileType',
    description: 'Microsoft Word — editable document',
    extension: '.docx',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  },
  xlsx: {
    label: 'Excel',
    icon: 'Table',
    description: 'Microsoft Excel — tables and data',
    extension: '.xlsx',
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  },
  pptx: {
    label: 'PowerPoint',
    icon: 'Presentation',
    description: 'Microsoft PowerPoint — slides from headings',
    extension: '.pptx',
    mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  },
  html: {
    label: 'HTML',
    icon: 'Code',
    description: 'Standalone HTML — styled, self-contained web page',
    extension: '.html',
    mimeType: 'text/html',
  },
}

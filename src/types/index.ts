export type ExportFormat = 'pdf' | 'docx' | 'xlsx' | 'pptx' | 'html'

export interface ExportOptions {
  format: ExportFormat
  filename?: string
  // PDF specific
  pageSize?: 'a4' | 'letter' | 'legal'
  orientation?: 'portrait' | 'landscape'
  margin?: number
  // DOCX specific
  includeTableOfContents?: boolean
  // XLSX specific
  sheetName?: string
  // Style
  theme?: 'light' | 'dark'
  fontSize?: number
  fontFamily?: string
}

export interface ConversionResult {
  success: boolean
  blob?: Blob
  error?: string
  filename: string
  format: ExportFormat
}

export interface MarkdownDocument {
  content: string
  filename: string
  lastModified: Date
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'system'
  editorFontSize: number
  editorFontFamily: string
  previewFontSize: number
  wordWrap: boolean
  lineNumbers: boolean
  minimap: boolean
  syncScroll: boolean
  autoSave: boolean
  conversionCount: number
  maxFreeConversions: number
  isPaid: boolean
}

export interface TableData {
  headers: string[]
  rows: string[][]
}

export interface UsageData {
  conversions: number
  maxFree: number
  isPro: boolean
  resetDate?: Date
}

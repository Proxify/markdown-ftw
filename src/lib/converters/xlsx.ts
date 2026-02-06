import * as XLSX from 'xlsx'
import type { ExportOptions, ConversionResult } from '@/types'
import { extractTables } from '@/lib/markdown/processor'

/**
 * Convert markdown tables to XLSX (Excel) format.
 * Extracts all tables from markdown, each becomes a sheet.
 * If no tables found, treats entire content as a single-cell document.
 */
export async function convertToXlsx(
  markdown: string,
  options: Partial<ExportOptions> = {}
): Promise<ConversionResult> {
  const filename = options.filename || 'document.xlsx'

  try {
    const tables = extractTables(markdown)
    const wb = XLSX.utils.book_new()

    if (tables.length === 0) {
      // No tables found — create a sheet with the raw text
      const ws = XLSX.utils.aoa_to_sheet([
        ['Content'],
        ...markdown.split('\n').map(line => [line]),
      ])
      
      // Auto-size column
      ws['!cols'] = [{ wch: 80 }]
      
      XLSX.utils.book_append_sheet(wb, ws, options.sheetName || 'Content')
    } else {
      tables.forEach((table, index) => {
        const data = [table.headers, ...table.rows]
        const ws = XLSX.utils.aoa_to_sheet(data)
        
        // Auto-size columns based on content
        const colWidths = table.headers.map((h, colIdx) => {
          const maxLen = Math.max(
            h.length,
            ...table.rows.map(row => (row[colIdx] || '').length)
          )
          return { wch: Math.min(Math.max(maxLen + 2, 10), 50) }
        })
        ws['!cols'] = colWidths
        
        // Style header row
        const sheetName = tables.length === 1
          ? (options.sheetName || 'Table')
          : `Table ${index + 1}`
        
        XLSX.utils.book_append_sheet(wb, ws, sheetName)
      })
    }

    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
    const blob = new Blob([wbout], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    })

    return {
      success: true,
      blob,
      filename,
      format: 'xlsx',
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Excel conversion failed',
      filename,
      format: 'xlsx',
    }
  }
}

/**
 * Smart table detection — also handles CSV-like content
 */
export function detectTabularContent(markdown: string): boolean {
  const tables = extractTables(markdown)
  return tables.length > 0
}

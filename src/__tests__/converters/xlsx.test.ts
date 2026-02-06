import { describe, it, expect } from 'vitest'
import { convertToXlsx, detectTabularContent } from '@/lib/converters/xlsx'

describe('XLSX Converter', () => {
  it('converts markdown with tables to xlsx', async () => {
    const md = '| Name | Age |\n|------|-----|\n| Alice | 30 |\n| Bob | 25 |'
    const result = await convertToXlsx(md)
    expect(result.success).toBe(true)
    expect(result.blob).toBeDefined()
    expect(result.format).toBe('xlsx')
  })

  it('creates content sheet when no tables present', async () => {
    const md = '# Just text\n\nNo tables here.'
    const result = await convertToXlsx(md)
    expect(result.success).toBe(true)
    expect(result.blob).toBeDefined()
  })

  it('handles multiple tables as separate sheets', async () => {
    const md = '| A | B |\n|---|---|\n| 1 | 2 |\n\n| C | D |\n|---|---|\n| 3 | 4 |'
    const result = await convertToXlsx(md)
    expect(result.success).toBe(true)
  })

  it('uses custom filename', async () => {
    const result = await convertToXlsx('| A |\n|---|\n| 1 |', { filename: 'data.xlsx' })
    expect(result.filename).toBe('data.xlsx')
  })

  it('uses custom sheet name', async () => {
    const result = await convertToXlsx('| A |\n|---|\n| 1 |', { sheetName: 'MyData' })
    expect(result.success).toBe(true)
  })

  it('handles large tables', async () => {
    let md = '| Col1 | Col2 | Col3 | Col4 | Col5 |\n|------|------|------|------|------|\n'
    for (let i = 0; i < 100; i++) {
      md += `| R${i}C1 | R${i}C2 | R${i}C3 | R${i}C4 | R${i}C5 |\n`
    }
    const result = await convertToXlsx(md)
    expect(result.success).toBe(true)
    expect(result.blob?.size).toBeGreaterThan(0)
  })

  it('handles empty table', async () => {
    const md = '| H1 | H2 |\n|---|---|'
    const result = await convertToXlsx(md)
    expect(result.success).toBe(true)
  })

  it('handles table with special characters', async () => {
    const md = '| Symbol | Value |\n|--------|-------|\n| $ | 100 |\n| € | 200 |\n| & | 300 |'
    const result = await convertToXlsx(md)
    expect(result.success).toBe(true)
  })

  it('generates correct MIME type', async () => {
    const result = await convertToXlsx('| A |\n|---|\n| 1 |')
    expect(result.blob?.type).toBe('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  })
})

describe('detectTabularContent', () => {
  it('detects tables', () => {
    expect(detectTabularContent('| A | B |\n|---|---|\n| 1 | 2 |')).toBe(true)
  })

  it('returns false for non-table content', () => {
    expect(detectTabularContent('# Just text')).toBe(false)
  })
})

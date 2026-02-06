import { describe, it, expect, vi, beforeEach } from 'vitest'
import { convert, FORMAT_INFO, downloadResult } from '@/lib/converters'
import type { ExportFormat, ConversionResult } from '@/types'

describe('Converter Index', () => {
  describe('convert()', () => {
    it('routes to PDF converter', async () => {
      // PDF needs DOM (html2pdf.js), so it will fail in jsdom
      // but it should at least route correctly
      const result = await convert('# Test', 'pdf')
      // PDF converter needs browser DOM — may fail in test env
      expect(result.format).toBe('pdf')
    })

    it('routes to DOCX converter', async () => {
      const result = await convert('# Test', 'docx')
      expect(result.success).toBe(true)
      expect(result.format).toBe('docx')
    })

    it('routes to XLSX converter', async () => {
      const result = await convert('| A |\n|---|\n| 1 |', 'xlsx')
      expect(result.success).toBe(true)
      expect(result.format).toBe('xlsx')
    })

    it('routes to PPTX converter', async () => {
      const result = await convert('# Slide 1', 'pptx')
      expect(result.success).toBe(true)
      expect(result.format).toBe('pptx')
    })

    it('routes to HTML converter', async () => {
      const result = await convert('# Test', 'html')
      expect(result.success).toBe(true)
      expect(result.format).toBe('html')
    })

    it('handles unsupported format gracefully', async () => {
      const result = await convert('# Test', 'rtf' as ExportFormat)
      expect(result.success).toBe(false)
      expect(result.error).toContain('Unsupported format')
    })

    it('passes options through to converter', async () => {
      const result = await convert('# Test', 'docx', { filename: 'custom.docx' })
      expect(result.filename).toBe('custom.docx')
    })
  })

  describe('FORMAT_INFO', () => {
    const formats: ExportFormat[] = ['pdf', 'docx', 'xlsx', 'pptx', 'html']

    formats.forEach(format => {
      it(`has complete info for ${format}`, () => {
        const info = FORMAT_INFO[format]
        expect(info).toBeDefined()
        expect(info.label).toBeTruthy()
        expect(info.icon).toBeTruthy()
        expect(info.description).toBeTruthy()
        expect(info.extension).toMatch(/^\.\w+$/)
        expect(info.mimeType).toBeTruthy()
      })
    })

    it('has correct extensions', () => {
      expect(FORMAT_INFO.pdf.extension).toBe('.pdf')
      expect(FORMAT_INFO.docx.extension).toBe('.docx')
      expect(FORMAT_INFO.xlsx.extension).toBe('.xlsx')
      expect(FORMAT_INFO.pptx.extension).toBe('.pptx')
      expect(FORMAT_INFO.html.extension).toBe('.html')
    })
  })

  describe('downloadResult()', () => {
    beforeEach(() => {
      // Mock DOM methods
      vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:test')
      vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    })

    it('does nothing for failed results', () => {
      const result: ConversionResult = {
        success: false,
        error: 'test error',
        filename: 'test.pdf',
        format: 'pdf',
      }
      // Should not throw
      downloadResult(result)
    })

    it('creates download link for successful results', () => {
      const mockClick = vi.fn()
      const mockAppendChild = vi.spyOn(document.body, 'appendChild').mockImplementation(() => document.body)
      const mockRemoveChild = vi.spyOn(document.body, 'removeChild').mockImplementation(() => document.body)

      vi.spyOn(document, 'createElement').mockReturnValue({
        href: '',
        download: '',
        click: mockClick,
        style: {},
      } as any)

      const result: ConversionResult = {
        success: true,
        blob: new Blob(['test']),
        filename: 'test.pdf',
        format: 'pdf',
      }

      downloadResult(result)
      expect(mockClick).toHaveBeenCalled()
    })
  })
})

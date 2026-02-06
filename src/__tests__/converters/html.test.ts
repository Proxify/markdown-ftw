import { describe, it, expect } from 'vitest'
import { convertToHtml } from '@/lib/converters/html'

// Helper to read blob content in jsdom (Blob.text() may not be available)
async function readBlob(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsText(blob)
  })
}

describe('HTML Converter', () => {
  it('converts markdown to standalone HTML', async () => {
    const result = await convertToHtml('# Hello\n\nWorld')
    expect(result.success).toBe(true)
    expect(result.blob).toBeDefined()
    expect(result.format).toBe('html')
  })

  it('includes DOCTYPE and full HTML structure', async () => {
    const result = await convertToHtml('# Test')
    const text = await readBlob(result.blob!)
    expect(text).toContain('<!DOCTYPE html>')
    expect(text).toContain('<html')
    expect(text).toContain('<head>')
    expect(text).toContain('<body>')
  })

  it('extracts title from first heading', async () => {
    const result = await convertToHtml('# My Document\n\nContent here')
    const text = await readBlob(result.blob!)
    expect(text).toContain('<title>My Document</title>')
  })

  it('includes KaTeX CSS', async () => {
    const result = await convertToHtml('$E = mc^2$')
    const text = await readBlob(result.blob!)
    expect(text).toContain('katex')
  })

  it('supports dark theme', async () => {
    const result = await convertToHtml('# Test', { theme: 'dark' })
    const text = await readBlob(result.blob!)
    expect(text).toContain('data-theme="dark"')
  })

  it('supports light theme', async () => {
    const result = await convertToHtml('# Test', { theme: 'light' })
    const text = await readBlob(result.blob!)
    expect(text).toContain('data-theme="light"')
  })

  it('includes MarkdownFTW attribution', async () => {
    const result = await convertToHtml('# Test')
    const text = await readBlob(result.blob!)
    expect(text).toContain('MarkdownFTW')
  })

  it('includes print styles', async () => {
    const result = await convertToHtml('# Test')
    const text = await readBlob(result.blob!)
    expect(text).toContain('@media print')
  })

  it('handles custom filename', async () => {
    const result = await convertToHtml('# Test', { filename: 'output.html' })
    expect(result.filename).toBe('output.html')
  })

  it('generates correct MIME type', async () => {
    const result = await convertToHtml('# Test')
    expect(result.blob?.type).toBe('text/html')
  })

  it('renders tables in HTML output', async () => {
    const md = '| A | B |\n|---|---|\n| 1 | 2 |'
    const result = await convertToHtml(md)
    const text = await readBlob(result.blob!)
    expect(text).toContain('<table>')
    expect(text).toContain('<th>')
  })

  it('renders code blocks with syntax classes', async () => {
    const md = '```javascript\nconst x = 1;\n```'
    const result = await convertToHtml(md)
    const text = await readBlob(result.blob!)
    expect(text).toContain('<pre>')
    expect(text).toContain('<code')
  })
})

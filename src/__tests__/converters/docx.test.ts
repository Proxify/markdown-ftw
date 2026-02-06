import { describe, it, expect } from 'vitest'
import { convertToDocx } from '@/lib/converters/docx'

describe('DOCX Converter', () => {
  it('converts simple markdown to docx blob', async () => {
    const result = await convertToDocx('# Hello\n\nWorld')
    expect(result.success).toBe(true)
    expect(result.blob).toBeDefined()
    expect(result.blob?.type).toBe('application/vnd.openxmlformats-officedocument.wordprocessingml.document')
    expect(result.format).toBe('docx')
  })

  it('uses custom filename', async () => {
    const result = await convertToDocx('# Test', { filename: 'custom.docx' })
    expect(result.filename).toBe('custom.docx')
  })

  it('handles headings of all levels', async () => {
    const md = '# H1\n## H2\n### H3\n#### H4\n##### H5\n###### H6'
    const result = await convertToDocx(md)
    expect(result.success).toBe(true)
  })

  it('handles bold and italic text', async () => {
    const md = '**bold** and *italic* and ***both***'
    const result = await convertToDocx(md)
    expect(result.success).toBe(true)
  })

  it('handles code blocks', async () => {
    const md = '```\ncode here\n```'
    const result = await convertToDocx(md)
    expect(result.success).toBe(true)
  })

  it('handles blockquotes', async () => {
    const md = '> This is a quote\n> With multiple lines'
    const result = await convertToDocx(md)
    expect(result.success).toBe(true)
  })

  it('handles unordered lists', async () => {
    const md = '- Item 1\n- Item 2\n- Item 3'
    const result = await convertToDocx(md)
    expect(result.success).toBe(true)
  })

  it('handles ordered lists', async () => {
    const md = '1. First\n2. Second\n3. Third'
    const result = await convertToDocx(md)
    expect(result.success).toBe(true)
  })

  it('handles tables', async () => {
    const md = '| A | B |\n|---|---|\n| 1 | 2 |'
    const result = await convertToDocx(md)
    expect(result.success).toBe(true)
  })

  it('handles horizontal rules', async () => {
    const md = '---'
    const result = await convertToDocx(md)
    expect(result.success).toBe(true)
  })

  it('handles inline code', async () => {
    const md = 'Use `npm install` to install'
    const result = await convertToDocx(md)
    expect(result.success).toBe(true)
  })

  it('handles strikethrough', async () => {
    const md = '~~deleted text~~'
    const result = await convertToDocx(md)
    expect(result.success).toBe(true)
  })

  it('handles links', async () => {
    const md = '[Google](https://google.com)'
    const result = await convertToDocx(md)
    expect(result.success).toBe(true)
  })

  it('handles empty content', async () => {
    const result = await convertToDocx('')
    expect(result.success).toBe(true)
  })

  it('generates non-zero blob size', async () => {
    const result = await convertToDocx('# Test Document\n\nWith some content.')
    expect(result.success).toBe(true)
    expect(result.blob?.size).toBeGreaterThan(0)
  })

  it('handles complex multi-element document', async () => {
    const md = `# Project Plan

## Overview

This is a **comprehensive** plan with *various* formatting.

### Goals

1. First goal
2. Second goal
3. Third goal

### Team

| Name | Role |
|------|------|
| Alice | Lead |
| Bob | Dev |

> Important note about the project.

\`\`\`javascript
const plan = buildPlan();
\`\`\`

---

Contact: [team@example.com](mailto:team@example.com)
`
    const result = await convertToDocx(md)
    expect(result.success).toBe(true)
    expect(result.blob?.size).toBeGreaterThan(1000) // Substantial document
  })
})

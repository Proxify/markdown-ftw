import { describe, it, expect } from 'vitest'
import { convertToPptx } from '@/lib/converters/pptx'

describe('PPTX Converter', () => {
  it('converts markdown with headings to pptx', async () => {
    const md = '# Title\n\n## Slide 1\n\nContent here\n\n## Slide 2\n\nMore content'
    const result = await convertToPptx(md)
    expect(result.success).toBe(true)
    expect(result.blob).toBeDefined()
    expect(result.format).toBe('pptx')
  })

  it('uses custom filename', async () => {
    const result = await convertToPptx('# Test', { filename: 'presentation.pptx' })
    expect(result.filename).toBe('presentation.pptx')
  })

  it('handles markdown without headings', async () => {
    const md = 'Just a paragraph.\n\nAnother paragraph.'
    const result = await convertToPptx(md)
    expect(result.success).toBe(true)
  })

  it('handles bullet point slides', async () => {
    const md = '# Presentation\n\n## Key Points\n\n- Point one\n- Point two\n- Point three'
    const result = await convertToPptx(md)
    expect(result.success).toBe(true)
  })

  it('handles tables in slides', async () => {
    const md = '# Data\n\n## Results\n\n| Metric | Value |\n|--------|-------|\n| Score  | 95    |'
    const result = await convertToPptx(md)
    expect(result.success).toBe(true)
  })

  it('handles many slides', async () => {
    let md = '# Big Presentation\n'
    for (let i = 1; i <= 20; i++) {
      md += `\n## Slide ${i}\n\nContent for slide ${i}\n`
    }
    const result = await convertToPptx(md)
    expect(result.success).toBe(true)
    expect(result.blob?.size).toBeGreaterThan(0)
  })

  it('handles mixed content slides', async () => {
    const md = `# Project Update

## Overview

This project is progressing well.

## Tasks

- Task 1: Design
- Task 2: Development
- Task 3: Testing

## Timeline

| Phase | Date |
|-------|------|
| Start | Jan  |
| End   | Mar  |

## Conclusion

Everything is on track.
`
    const result = await convertToPptx(md)
    expect(result.success).toBe(true)
    expect(result.blob?.size).toBeGreaterThan(1000)
  })

  it('handles empty content', async () => {
    const result = await convertToPptx('')
    expect(result.success).toBe(true)
  })

  it('handles deep heading levels', async () => {
    const md = '# H1\n## H2\n### H3\n#### H4\n##### H5\n###### H6'
    const result = await convertToPptx(md)
    expect(result.success).toBe(true)
  })

  it('generates substantial file for complex document', async () => {
    const md = `# Annual Report 2026

## Executive Summary

Our company had a record year with **$10M** in revenue.

## Financial Highlights

| Quarter | Revenue | Growth |
|---------|---------|--------|
| Q1      | $2M     | +15%   |
| Q2      | $2.5M   | +25%   |
| Q3      | $2.8M   | +12%   |
| Q4      | $2.7M   | -3%    |

## Key Achievements

- Launched 3 new products
- Expanded to 5 new markets
- Hired 50 new team members
- Customer satisfaction at 95%

## Looking Ahead

Next year we plan to:

- Double our engineering team
- Enter the European market
- Launch our mobile platform
`
    const result = await convertToPptx(md)
    expect(result.success).toBe(true)
    expect(result.blob?.size).toBeGreaterThan(5000)
  })
})

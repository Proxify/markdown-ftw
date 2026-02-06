import { describe, it, expect } from 'vitest'
import { markdownToHtml, extractTables, extractHeadings, countWords, countChars } from '@/lib/markdown/processor'

describe('Markdown Processor', () => {
  describe('markdownToHtml', () => {
    // === HEADINGS ===
    it('converts h1 heading', async () => {
      const html = await markdownToHtml('# Hello World')
      expect(html).toContain('<h1>')
      expect(html).toContain('Hello World')
    })

    it('converts all heading levels (h1-h6)', async () => {
      const md = `# H1\n## H2\n### H3\n#### H4\n##### H5\n###### H6`
      const html = await markdownToHtml(md)
      for (let i = 1; i <= 6; i++) {
        expect(html).toContain(`<h${i}>`)
        expect(html).toContain(`H${i}`)
      }
    })

    // === INLINE FORMATTING ===
    it('converts bold text', async () => {
      const html = await markdownToHtml('**bold text**')
      expect(html).toContain('<strong>')
      expect(html).toContain('bold text')
    })

    it('converts italic text', async () => {
      const html = await markdownToHtml('*italic text*')
      expect(html).toContain('<em>')
      expect(html).toContain('italic text')
    })

    it('converts bold+italic text', async () => {
      const html = await markdownToHtml('***bold italic***')
      expect(html).toContain('<strong>')
      expect(html).toContain('<em>')
    })

    it('converts strikethrough (GFM)', async () => {
      const html = await markdownToHtml('~~deleted~~')
      expect(html).toContain('<del>')
      expect(html).toContain('deleted')
    })

    it('converts inline code', async () => {
      const html = await markdownToHtml('Use `console.log()` to debug')
      expect(html).toContain('<code>')
      expect(html).toContain('console.log()')
    })

    // === LINKS AND IMAGES ===
    it('converts links', async () => {
      const html = await markdownToHtml('[Google](https://google.com)')
      expect(html).toContain('<a')
      expect(html).toContain('href="https://google.com"')
      expect(html).toContain('Google')
    })

    it('converts images', async () => {
      const html = await markdownToHtml('![Alt text](image.png)')
      expect(html).toContain('<img')
      expect(html).toContain('src="image.png"')
      expect(html).toContain('alt="Alt text"')
    })

    it('converts autolinks (GFM)', async () => {
      const html = await markdownToHtml('Visit https://example.com for more')
      expect(html).toContain('<a')
      expect(html).toContain('https://example.com')
    })

    // === CODE BLOCKS ===
    it('converts fenced code blocks', async () => {
      const md = '```javascript\nconst x = 1;\n```'
      const html = await markdownToHtml(md)
      expect(html).toContain('<pre>')
      expect(html).toContain('<code')
      // Content gets syntax-highlighted with spans, so check for keywords
      expect(html).toContain('const')
      expect(html).toContain('language-javascript')
    })

    it('converts indented code blocks', async () => {
      const md = '    const x = 1;\n    const y = 2;'
      const html = await markdownToHtml(md)
      expect(html).toContain('<pre>')
      expect(html).toContain('<code')
    })

    // === LISTS ===
    it('converts unordered lists', async () => {
      const md = '- Item 1\n- Item 2\n- Item 3'
      const html = await markdownToHtml(md)
      expect(html).toContain('<ul>')
      expect(html).toContain('<li>')
      expect(html).toContain('Item 1')
    })

    it('converts ordered lists', async () => {
      const md = '1. First\n2. Second\n3. Third'
      const html = await markdownToHtml(md)
      expect(html).toContain('<ol>')
      expect(html).toContain('<li>')
      expect(html).toContain('First')
    })

    it('converts nested lists', async () => {
      const md = '- Parent\n  - Child\n    - Grandchild'
      const html = await markdownToHtml(md)
      expect(html).toContain('<ul>')
      expect(html).toContain('<li>')
      // Should have nested ul
      const ulCount = (html.match(/<ul>/g) || []).length
      expect(ulCount).toBeGreaterThanOrEqual(2)
    })

    it('converts task lists (GFM)', async () => {
      const md = '- [x] Done\n- [ ] Todo'
      const html = await markdownToHtml(md)
      expect(html).toContain('type="checkbox"')
      expect(html).toContain('checked')
      expect(html).toContain('Done')
    })

    // === BLOCKQUOTES ===
    it('converts blockquotes', async () => {
      const html = await markdownToHtml('> This is a quote')
      expect(html).toContain('<blockquote>')
      expect(html).toContain('This is a quote')
    })

    it('converts nested blockquotes', async () => {
      const md = '> Level 1\n>> Level 2'
      const html = await markdownToHtml(md)
      const bqCount = (html.match(/<blockquote>/g) || []).length
      expect(bqCount).toBeGreaterThanOrEqual(2)
    })

    // === TABLES (GFM) ===
    it('converts tables', async () => {
      const md = '| Header 1 | Header 2 |\n|----------|----------|\n| Cell 1   | Cell 2   |'
      const html = await markdownToHtml(md)
      expect(html).toContain('<table>')
      expect(html).toContain('<th>')
      expect(html).toContain('<td>')
      expect(html).toContain('Header 1')
      expect(html).toContain('Cell 1')
    })

    it('converts tables with alignment', async () => {
      const md = '| Left | Center | Right |\n|:-----|:------:|------:|\n| L    | C      | R     |'
      const html = await markdownToHtml(md)
      expect(html).toContain('<table>')
      expect(html).toContain('align')
    })

    // === HORIZONTAL RULES ===
    it('converts horizontal rules (---)', async () => {
      const html = await markdownToHtml('---')
      expect(html).toContain('<hr')
    })

    it('converts horizontal rules (***)', async () => {
      const html = await markdownToHtml('***')
      expect(html).toContain('<hr')
    })

    // === HTML (raw) ===
    it('passes through raw HTML', async () => {
      const html = await markdownToHtml('<div class="custom">Content</div>')
      expect(html).toContain('<div class="custom">Content</div>')
    })

    // === MATH (KaTeX) ===
    it('converts inline math', async () => {
      const html = await markdownToHtml('Inline: $E = mc^2$')
      expect(html).toContain('katex')
    })

    it('converts block math', async () => {
      const html = await markdownToHtml('$$\n\\int_0^1 x^2 dx\n$$')
      expect(html).toContain('katex')
    })

    // === FRONTMATTER ===
    it('handles YAML frontmatter without rendering it', async () => {
      const md = '---\ntitle: Test\nauthor: User\n---\n\n# Hello'
      const html = await markdownToHtml(md)
      expect(html).toContain('<h1>')
      expect(html).not.toContain('title: Test')
    })

    // === PARAGRAPHS ===
    it('converts paragraphs', async () => {
      const md = 'First paragraph.\n\nSecond paragraph.'
      const html = await markdownToHtml(md)
      const pCount = (html.match(/<p>/g) || []).length
      expect(pCount).toBe(2)
    })

    // === LINE BREAKS ===
    it('converts hard line breaks', async () => {
      const md = 'Line one  \nLine two'
      const html = await markdownToHtml(md)
      expect(html).toContain('<br')
    })

    // === ESCAPING ===
    it('handles escaped characters', async () => {
      const html = await markdownToHtml('\\*not italic\\*')
      expect(html).not.toContain('<em>')
      expect(html).toContain('*not italic*')
    })

    // === COMPLEX DOCUMENTS ===
    it('handles a complex multi-element document', async () => {
      const md = `# Title

Some **bold** and *italic* text with \`code\`.

## Section

- List item 1
- List item 2

| Col A | Col B |
|-------|-------|
| 1     | 2     |

> A blockquote

\`\`\`python
def hello():
    print("world")
\`\`\`

---

[Link](https://example.com)
`
      const html = await markdownToHtml(md)
      expect(html).toContain('<h1>')
      expect(html).toContain('<h2>')
      expect(html).toContain('<strong>')
      expect(html).toContain('<em>')
      expect(html).toContain('<code')
      expect(html).toContain('<ul>')
      expect(html).toContain('<table>')
      expect(html).toContain('<blockquote>')
      expect(html).toContain('<pre>')
      expect(html).toContain('<hr')
      expect(html).toContain('<a')
    })
  })

  describe('extractTables', () => {
    it('extracts a simple table', () => {
      const md = '| A | B |\n|---|---|\n| 1 | 2 |'
      const tables = extractTables(md)
      expect(tables).toHaveLength(1)
      expect(tables[0].headers).toEqual(['A', 'B'])
      expect(tables[0].rows).toEqual([['1', '2']])
    })

    it('extracts multiple tables', () => {
      const md = '| H1 | H2 |\n|---|---|\n| a | b |\n\nSome text\n\n| H3 | H4 |\n|---|---|\n| c | d |'
      const tables = extractTables(md)
      expect(tables).toHaveLength(2)
    })

    it('extracts table with multiple rows', () => {
      const md = '| Name | Age |\n|------|-----|\n| Alice | 30 |\n| Bob | 25 |\n| Charlie | 35 |'
      const tables = extractTables(md)
      expect(tables).toHaveLength(1)
      expect(tables[0].rows).toHaveLength(3)
    })

    it('returns empty array when no tables', () => {
      const tables = extractTables('# Just a heading\n\nAnd a paragraph.')
      expect(tables).toHaveLength(0)
    })

    it('handles table with alignment markers', () => {
      const md = '| Left | Center | Right |\n|:-----|:------:|------:|\n| a | b | c |'
      const tables = extractTables(md)
      expect(tables).toHaveLength(1)
      expect(tables[0].headers).toEqual(['Left', 'Center', 'Right'])
    })
  })

  describe('extractHeadings', () => {
    it('extracts all heading levels', () => {
      const md = '# H1\n## H2\n### H3\n#### H4'
      const headings = extractHeadings(md)
      expect(headings).toHaveLength(4)
      expect(headings[0]).toEqual({ level: 1, text: 'H1', id: 'h1' })
      expect(headings[1]).toEqual({ level: 2, text: 'H2', id: 'h2' })
    })

    it('generates slugified IDs', () => {
      const headings = extractHeadings('# Hello World\n## Getting Started')
      expect(headings[0].id).toBe('hello-world')
      expect(headings[1].id).toBe('getting-started')
    })

    it('strips inline formatting from heading text', () => {
      const headings = extractHeadings('# **Bold** and *italic* heading')
      expect(headings[0].text).toBe('Bold and italic heading')
    })

    it('returns empty array for no headings', () => {
      expect(extractHeadings('Just text')).toHaveLength(0)
    })
  })

  describe('countWords', () => {
    it('counts words in plain text', () => {
      expect(countWords('Hello world')).toBe(2)
    })

    it('excludes code blocks', () => {
      const md = 'Hello\n\n```\ncode here not counted\n```\n\nWorld'
      expect(countWords(md)).toBeLessThan(6) // Not counting code block words
    })

    it('handles empty string', () => {
      expect(countWords('')).toBe(0)
    })

    it('strips markdown syntax', () => {
      const count = countWords('**bold** and *italic* text')
      expect(count).toBeGreaterThanOrEqual(3)
      expect(count).toBeLessThanOrEqual(4)
    })
  })

  describe('countChars', () => {
    it('counts all characters including markdown', () => {
      expect(countChars('Hello')).toBe(5)
    })

    it('counts newlines', () => {
      expect(countChars('A\nB')).toBe(3)
    })
  })
})

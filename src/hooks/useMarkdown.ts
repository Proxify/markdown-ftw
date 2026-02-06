'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { markdownToHtml, countWords, countChars } from '@/lib/markdown/processor'
import { convertToDiscordString } from '@/lib/converters/discord'

const DEFAULT_MARKDOWN = `# Welcome to MarkdownFTW ✨

The **ultimate** markdown converter. Write, preview, and export to any format — all in your browser.

## Features

- 📝 **Live Preview** — See your changes instantly
- 📄 **PDF Export** — Print-ready documents
- 📑 **Word Export** — Editable .docx files
- 📊 **Excel Export** — Tables to spreadsheets
- 📽️ **PowerPoint** — Slides from headings
- 🌐 **HTML Export** — Styled, standalone pages
- 🔒 **100% Client-Side** — Your data never leaves your browser

## Markdown Examples

### Text Formatting

**Bold text**, *italic text*, ***bold and italic***, ~~strikethrough~~, \`inline code\`

### Links and Images

[Visit MarkdownFTW](https://markdownftw.com)

### Code Blocks

\`\`\`javascript
function convert(markdown) {
  // All conversions happen in your browser
  return magicConverter(markdown, 'pdf');
}
\`\`\`

### Tables

| Feature | Free | Pro |
|---------|------|-----|
| Live Preview | ✅ | ✅ |
| PDF Export | 2/month | Unlimited |
| Word Export | 2/month | Unlimited |
| Excel Export | 2/month | Unlimited |
| PowerPoint | 2/month | Unlimited |
| HTML Export | 2/month | Unlimited |

### Blockquotes

> "The best markdown converter doesn't upload your files to a server — it converts them right in your browser."
> — MarkdownFTW

### Task Lists

- [x] Write markdown
- [x] Preview in real-time
- [ ] Export to PDF
- [ ] Share with the world

### Math (KaTeX)

Inline math: $E = mc^2$

Block math:

$$
\\int_{-\\infty}^{\\infty} e^{-x^2} dx = \\sqrt{\\pi}
$$

---

*Built with ❤️ by MarkdownFTW — [markdownftw.com](https://markdownftw.com)*
`

export function useMarkdown() {
  const [markdown, setMarkdown] = useState(DEFAULT_MARKDOWN)
  const [html, setHtml] = useState('')
  const [discordHtml, setDiscordHtml] = useState('')
  const [discordMode, setDiscordMode] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [wordCount, setWordCount] = useState(0)
  const [charCount, setCharCount] = useState(0)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const processMarkdown = useCallback(async (md: string, includeDiscord?: boolean) => {
    setIsProcessing(true)
    try {
      const result = await markdownToHtml(md)
      setHtml(result)
      setWordCount(countWords(md))
      setCharCount(countChars(md))

      // Also process Discord version if needed
      if (includeDiscord ?? discordMode) {
        const discordMd = convertToDiscordString(md)
        const discordResult = await markdownToHtml(discordMd)
        setDiscordHtml(discordResult)
      }
    } catch (err) {
      console.error('Markdown processing error:', err)
    } finally {
      setIsProcessing(false)
    }
  }, [discordMode])

  const updateMarkdown = useCallback(
    (value: string) => {
      setMarkdown(value)
      if (debounceRef.current) clearTimeout(debounceRef.current)
      debounceRef.current = setTimeout(() => processMarkdown(value), 150)
    },
    [processMarkdown]
  )

  // Process initial content
  useEffect(() => {
    processMarkdown(markdown)
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Re-process when discord mode toggles
  useEffect(() => {
    if (discordMode) {
      processMarkdown(markdown, true)
    }
  }, [discordMode]) // eslint-disable-line react-hooks/exhaustive-deps

  return {
    markdown,
    html,
    discordHtml,
    discordMode,
    setDiscordMode,
    isProcessing,
    wordCount,
    charCount,
    updateMarkdown,
    setMarkdown: (md: string) => {
      setMarkdown(md)
      processMarkdown(md)
    },
  }
}

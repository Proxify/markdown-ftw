# MarkdownFTW ✨

> The ultimate Markdown converter. Write, preview, and export to any format — 100% in your browser.

**[markdownftw.com](https://markdownftw.com)** · **[markdownforthe.win](https://markdownforthe.win)**

## Features

- 📝 **Live Editor** — CodeMirror 6 with full syntax highlighting, line numbers, and keyboard shortcuts
- 👁️ **Instant Preview** — Real-time rendered preview as you type
- 📄 **PDF Export** — Beautiful, print-ready documents
- 📘 **Word Export** — Editable .docx with headings, tables, lists, and formatting
- 📊 **Excel Export** — Tables auto-extracted to spreadsheet sheets
- 🎨 **PowerPoint Export** — Headings become slides, bullets stay bullets
- 🌐 **HTML Export** — Standalone, styled, self-contained web pages
- 🔒 **100% Client-Side** — Your data never leaves your browser. Ever.

## Markdown Support

Full **CommonMark** + extensions:

- **GFM** — Tables, strikethrough, task lists, autolinks
- **Math** — KaTeX rendering for $inline$ and $$block$$ equations
- **Frontmatter** — YAML/TOML frontmatter support
- **Syntax Highlighting** — 190+ languages via highlight.js
- **Raw HTML** — Passthrough for custom elements

## Stack

- **Next.js 16** (App Router, Turbopack)
- **React 19** + **TypeScript**
- **Tailwind CSS v4** — Modern utility-first styling
- **CodeMirror 6** — Best-in-class editor framework
- **unified/remark/rehype** — Gold-standard markdown processing
- **Framer Motion** — Smooth animations
- **Vitest** — Fast, modern test runner

### Client-Side Libraries

| Format | Library | Method |
|--------|---------|--------|
| PDF | html2pdf.js | HTML → Canvas → PDF |
| Word | docx | Direct OOXML generation |
| Excel | SheetJS | Array → Workbook → XLSX |
| PowerPoint | pptxgenjs | Slide-by-slide generation |
| HTML | rehype-stringify | AST → Styled HTML |

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Run tests
npm test

# Build for production
npm run build
```

## Testing

91 tests covering:
- Markdown processing (all CommonMark + GFM elements)
- DOCX conversion (headings, lists, tables, formatting)
- XLSX conversion (table extraction, multi-sheet, special chars)
- HTML conversion (themes, structure, styles)
- Usage tracking (free tier, pro upgrade, persistence)

```bash
npm run test:run        # Run all tests
npm run test:coverage   # With coverage report
```

## Pricing Model

- **Free**: 2 conversions per month
- **Monthly**: $4.99/month — unlimited
- **Lifetime**: $29 one-time — unlimited forever

## Domains

- `markdownftw.com`
- `markdownforthe.win`

## License

Proprietary. All rights reserved.

---

*Built by [Sudonyx](https://github.com/sudonyx) 🖤*

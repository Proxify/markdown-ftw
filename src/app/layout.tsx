import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'MarkdownFTW — The Ultimate Markdown Converter',
  description: 'Convert Markdown to PDF, Word, Excel, PowerPoint, and HTML. Live preview, 100% client-side, your data never leaves your browser.',
  keywords: ['markdown', 'converter', 'pdf', 'word', 'excel', 'powerpoint', 'html', 'editor', 'preview'],
  authors: [{ name: 'MarkdownFTW' }],
  openGraph: {
    title: 'MarkdownFTW — The Ultimate Markdown Converter',
    description: 'Convert Markdown to PDF, Word, Excel, PowerPoint, and HTML. 100% client-side.',
    url: 'https://markdownftw.com',
    siteName: 'MarkdownFTW',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MarkdownFTW — The Ultimate Markdown Converter',
    description: 'Convert Markdown to PDF, Word, Excel, PowerPoint, and HTML. 100% client-side.',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css"
          crossOrigin="anonymous"
        />
        <link
          rel="preconnect"
          href="https://fonts.googleapis.com"
        />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased bg-[#06060b] text-white overflow-hidden">
        {children}
      </body>
    </html>
  )
}

'use client'

import { useRef, useEffect } from 'react'

interface MarkdownPreviewProps {
  html: string
  className?: string
}

export function MarkdownPreview({ html, className }: MarkdownPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Scroll to top when content changes significantly
    if (containerRef.current) {
      // Don't auto-scroll — let user control scroll position
    }
  }, [html])

  return (
    <div
      ref={containerRef}
      className={`h-full overflow-auto px-8 py-6 ${className || ''}`}
    >
      <article
        className="prose prose-lg prose-invert max-w-none markdown-preview"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  )
}

'use client'

import { forwardRef } from 'react'

interface MarkdownPreviewProps {
  html: string
  className?: string
}

export const MarkdownPreview = forwardRef<HTMLDivElement, MarkdownPreviewProps>(
  function MarkdownPreview({ html, className }, ref) {
    return (
      <div
        ref={ref}
        className={`h-full overflow-auto px-8 py-6 ${className || ''}`}
      >
        <article
          className="prose prose-lg prose-invert max-w-none markdown-preview"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    )
  }
)

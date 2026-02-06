'use client'

import { FileText, Hash, Type, Clock } from 'lucide-react'

interface StatusBarProps {
  wordCount: number
  charCount: number
  filename?: string
  isProcessing: boolean
}

export function StatusBar({ wordCount, charCount, filename, isProcessing }: StatusBarProps) {
  return (
    <div className="flex items-center justify-between px-4 py-1.5 border-t border-white/5 bg-[#0a0a1a]/60 text-[11px] text-white/30">
      <div className="flex items-center gap-4">
        {filename && (
          <span className="flex items-center gap-1.5">
            <FileText size={11} />
            {filename}
          </span>
        )}
        <span className="flex items-center gap-1.5">
          <Type size={11} />
          {wordCount.toLocaleString()} words
        </span>
        <span className="flex items-center gap-1.5">
          <Hash size={11} />
          {charCount.toLocaleString()} chars
        </span>
      </div>
      <div className="flex items-center gap-2">
        {isProcessing && (
          <span className="flex items-center gap-1 text-violet-400/60">
            <Clock size={11} className="animate-spin" />
            Processing...
          </span>
        )}
        <span>Markdown + GFM + Math</span>
      </div>
    </div>
  )
}

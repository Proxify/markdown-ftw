'use client'

import { useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { List, ChevronRight } from 'lucide-react'
import { extractHeadings } from '@/lib/markdown/processor'

interface TableOfContentsProps {
  markdown: string
  isOpen: boolean
  onToggle: () => void
}

export function TableOfContents({ markdown, isOpen, onToggle }: TableOfContentsProps) {
  const headings = useMemo(() => extractHeadings(markdown), [markdown])

  if (headings.length === 0) return null

  return (
    <div className="relative">
      <button
        onClick={onToggle}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-white/40 hover:text-white/70 hover:bg-white/5 transition-all text-xs"
        title="Table of Contents"
      >
        <List size={14} />
        <span className="hidden sm:inline">TOC</span>
        <ChevronRight
          size={12}
          className={`transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full left-0 mt-1 z-50 w-64 max-h-80 overflow-auto rounded-xl bg-[#0f0f23]/95 backdrop-blur-xl border border-white/10 shadow-2xl shadow-black/40"
          >
            <div className="p-3">
              <div className="text-[10px] uppercase tracking-wider text-white/30 font-medium mb-2 px-2">
                Table of Contents
              </div>
              <nav className="space-y-0.5">
                {headings.map((heading, i) => (
                  <a
                    key={`${heading.id}-${i}`}
                    href={`#${heading.id}`}
                    className={`
                      block px-2 py-1.5 rounded-lg text-sm transition-colors
                      hover:bg-white/5 hover:text-white
                      ${heading.level === 1 ? 'text-white/80 font-medium' : 'text-white/50'}
                    `}
                    style={{ paddingLeft: `${(heading.level - 1) * 12 + 8}px` }}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                        style={{
                          backgroundColor:
                            heading.level === 1
                              ? '#8b5cf6'
                              : heading.level === 2
                              ? '#a78bfa'
                              : '#c4b5fd',
                          opacity: heading.level > 3 ? 0.4 : 0.7,
                        }}
                      />
                      <span className="truncate">{heading.text}</span>
                    </span>
                  </a>
                ))}
              </nav>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

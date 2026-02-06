'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Eye, Code2, GripVertical, Keyboard } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { StatusBar } from '@/components/layout/StatusBar'
import { MarkdownEditor } from '@/components/editor/MarkdownEditor'
import { MarkdownPreview } from '@/components/preview/MarkdownPreview'
import { TableOfContents } from '@/components/preview/TableOfContents'
import { ExportBar } from '@/components/export/ExportBar'
import { PaywallModal } from '@/components/export/PaywallModal'
import { KeyboardShortcuts } from '@/components/ui/KeyboardShortcuts'
import { FileDropZone, FileUploadButton } from '@/components/editor/FileDropZone'
import { useMarkdown } from '@/hooks/useMarkdown'
import { useExport } from '@/hooks/useExport'
import type { ExportFormat } from '@/types'

export default function Home() {
  const { markdown, html, isProcessing, wordCount, charCount, updateMarkdown, setMarkdown } = useMarkdown()
  const { isExporting, exportFormat, remaining, error, showPaywall, exportDocument, dismissPaywall, clearError } = useExport()

  const [filename, setFilename] = useState<string | undefined>()
  const [splitRatio, setSplitRatio] = useState(50)
  const [isDraggingHandle, setIsDraggingHandle] = useState(false)
  const [showToc, setShowToc] = useState(false)
  const [showShortcuts, setShowShortcuts] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  // Handle file drop/upload
  const handleFileLoad = useCallback(
    (content: string, name: string) => {
      setMarkdown(content)
      setFilename(name)
    },
    [setMarkdown]
  )

  // Resizable split pane
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    setIsDraggingHandle(true)
  }, [])

  useEffect(() => {
    if (!isDraggingHandle) return

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      const ratio = ((e.clientX - rect.left) / rect.width) * 100
      setSplitRatio(Math.max(20, Math.min(80, ratio)))
    }

    const handleMouseUp = () => {
      setIsDraggingHandle(false)
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDraggingHandle])

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // ? to toggle shortcuts
      if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
        // Only if not typing in editor
        if ((e.target as HTMLElement)?.closest('.cm-editor')) return
        setShowShortcuts(s => !s)
      }
      // Ctrl+Shift+P → PDF
      if (e.ctrlKey && e.shiftKey && e.key === 'P') {
        e.preventDefault()
        handleExport('pdf')
      }
      // Ctrl+Shift+W → Word
      if (e.ctrlKey && e.shiftKey && e.key === 'W') {
        e.preventDefault()
        handleExport('docx')
      }
      // Ctrl+Shift+E → Excel
      if (e.ctrlKey && e.shiftKey && e.key === 'E') {
        e.preventDefault()
        handleExport('xlsx')
      }
      // Ctrl+Shift+H → HTML
      if (e.ctrlKey && e.shiftKey && e.key === 'H') {
        e.preventDefault()
        handleExport('html')
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [markdown, filename]) // eslint-disable-line react-hooks/exhaustive-deps

  // Export handler
  const handleExport = useCallback(
    (format: ExportFormat, options?: Record<string, unknown>) => {
      clearError()
      const fname = filename?.replace(/\.[^.]+$/, '') || 'document'
      exportDocument(markdown, format, { ...options, filename: `${fname}.${format}` })
    },
    [markdown, filename, exportDocument, clearError]
  )

  return (
    <div className="flex flex-col h-screen">
      <Header />

      {/* Export bar */}
      <div className="px-6 py-3 border-b border-white/5 bg-[#08081a]/80 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <FileUploadButton onFileLoad={handleFileLoad} />
          <div className="h-6 w-px bg-white/10" />
          <ExportBar
            onExport={handleExport}
            isExporting={isExporting}
            exportFormat={exportFormat}
            remaining={remaining}
            error={error}
          />
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => setShowShortcuts(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-white/30 hover:text-white/60 hover:bg-white/5 transition-all text-xs"
              title="Keyboard Shortcuts (?)"
            >
              <Keyboard size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Panel labels */}
      <div className="flex border-b border-white/5 bg-[#08081a]/40">
        <div
          style={{ width: `${splitRatio}%` }}
          className="flex items-center gap-2 px-4 py-1.5 border-r border-white/5"
        >
          <Code2 size={12} className="text-violet-400/60" />
          <span className="text-[11px] font-medium text-white/40 uppercase tracking-wider">Editor</span>
        </div>
        <div className="flex-1 flex items-center justify-between px-4 py-1.5">
          <div className="flex items-center gap-2">
            <Eye size={12} className="text-emerald-400/60" />
            <span className="text-[11px] font-medium text-white/40 uppercase tracking-wider">Preview</span>
          </div>
          <TableOfContents
            markdown={markdown}
            isOpen={showToc}
            onToggle={() => setShowToc(!showToc)}
          />
        </div>
      </div>

      {/* Main content — split pane */}
      <div
        ref={containerRef}
        className={`flex-1 flex overflow-hidden ${isDraggingHandle ? 'cursor-col-resize select-none' : ''}`}
      >
        {/* Editor pane */}
        <div
          style={{ width: `${splitRatio}%` }}
          className="h-full overflow-hidden border-r border-white/5 bg-[#0c0c1e]"
        >
          <FileDropZone onFileLoad={handleFileLoad}>
            <MarkdownEditor value={markdown} onChange={updateMarkdown} />
          </FileDropZone>
        </div>

        {/* Resize handle */}
        <div
          className="resize-handle flex items-center justify-center"
          onMouseDown={handleMouseDown}
        >
          <GripVertical size={12} className="text-white/20" />
        </div>

        {/* Preview pane */}
        <div
          style={{ width: `${100 - splitRatio}%` }}
          className="h-full overflow-hidden bg-[#0a0a18]"
        >
          <MarkdownPreview html={html} />
        </div>
      </div>

      <StatusBar
        wordCount={wordCount}
        charCount={charCount}
        filename={filename}
        isProcessing={isProcessing}
      />

      {/* Modals */}
      <PaywallModal isOpen={showPaywall} onClose={dismissPaywall} />
      <KeyboardShortcuts isOpen={showShortcuts} onClose={() => setShowShortcuts(false)} />
    </div>
  )
}

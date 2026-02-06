'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { PanelLeftClose, PanelRightClose, Eye, Code2, GripVertical } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { StatusBar } from '@/components/layout/StatusBar'
import { MarkdownEditor } from '@/components/editor/MarkdownEditor'
import { MarkdownPreview } from '@/components/preview/MarkdownPreview'
import { ExportBar } from '@/components/export/ExportBar'
import { PaywallModal } from '@/components/export/PaywallModal'
import { FileDropZone, FileUploadButton } from '@/components/editor/FileDropZone'
import { useMarkdown } from '@/hooks/useMarkdown'
import { useExport } from '@/hooks/useExport'

export default function Home() {
  const { markdown, html, isProcessing, wordCount, charCount, updateMarkdown, setMarkdown } = useMarkdown()
  const { isExporting, exportFormat, remaining, error, showPaywall, exportDocument, dismissPaywall, clearError } = useExport()

  const [filename, setFilename] = useState<string | undefined>()
  const [splitRatio, setSplitRatio] = useState(50)
  const [isDraggingHandle, setIsDraggingHandle] = useState(false)
  const [activePanel, setActivePanel] = useState<'editor' | 'preview'>('editor')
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

  // Export handler
  const handleExport = useCallback(
    (format: Parameters<typeof exportDocument>[1], options?: Parameters<typeof exportDocument>[2]) => {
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
        <div className="flex-1 flex items-center gap-2 px-4 py-1.5">
          <Eye size={12} className="text-emerald-400/60" />
          <span className="text-[11px] font-medium text-white/40 uppercase tracking-wider">Preview</span>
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
          onClick={() => setActivePanel('editor')}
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
          onClick={() => setActivePanel('preview')}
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

      {/* Paywall modal */}
      <PaywallModal isOpen={showPaywall} onClose={dismissPaywall} />
    </div>
  )
}

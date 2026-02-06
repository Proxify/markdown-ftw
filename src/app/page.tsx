'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import {
  Eye, Code2, GripVertical, Keyboard, BookTemplate,
  Copy, Check, Link2, Sun, Moon, ArrowDownToLine,
} from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { StatusBar } from '@/components/layout/StatusBar'
import { MarkdownEditor } from '@/components/editor/MarkdownEditor'
import { MarkdownPreview } from '@/components/preview/MarkdownPreview'
import { TableOfContents } from '@/components/preview/TableOfContents'
import { ExportBar } from '@/components/export/ExportBar'
import { PaywallModal } from '@/components/export/PaywallModal'
import { KeyboardShortcuts } from '@/components/ui/KeyboardShortcuts'
import { TemplateGallery } from '@/components/editor/TemplateGallery'
import { FileDropZone, FileUploadButton } from '@/components/editor/FileDropZone'
import { useMarkdown } from '@/hooks/useMarkdown'
import { useExport } from '@/hooks/useExport'
import { useClipboard } from '@/hooks/useClipboard'
import { convertToDiscord } from '@/lib/converters/discord'
import { downloadResult } from '@/lib/converters'
import { useSyncScroll } from '@/hooks/useSyncScroll'
import { useLicense } from '@/hooks/useLicense'
import type { ExportFormat } from '@/types'

export default function Home() {
  const { markdown, html, discordHtml, discordMode, setDiscordMode, isProcessing, wordCount, charCount, updateMarkdown, setMarkdown } = useMarkdown()
  const { isExporting, exportFormat, remaining, error, showPaywall, exportDocument, dismissPaywall, clearError } = useExport()
  const { copied, copy } = useClipboard()
  const { license, isPro, isVerifying, verified } = useLicense()

  const [filename, setFilename] = useState<string | undefined>()
  const [splitRatio, setSplitRatio] = useState(50)
  const [isDraggingHandle, setIsDraggingHandle] = useState(false)
  const [showToc, setShowToc] = useState(false)
  const [showShortcuts, setShowShortcuts] = useState(false)
  const [showTemplates, setShowTemplates] = useState(false)
  const [syncScrollEnabled, setSyncScrollEnabled] = useState(true)
  const [previewTheme, setPreviewTheme] = useState<'dark' | 'light'>('dark')
  const containerRef = useRef<HTMLDivElement>(null)
  const { editorRef, previewRef } = useSyncScroll(syncScrollEnabled)

  // Handle file drop/upload
  const handleFileLoad = useCallback(
    (content: string, name: string) => {
      setMarkdown(content)
      setFilename(name)
    },
    [setMarkdown]
  )

  // Handle template selection
  const handleTemplateSelect = useCallback(
    (content: string, name: string) => {
      setMarkdown(content)
      setFilename(`${name.toLowerCase().replace(/\s+/g, '-')}.md`)
    },
    [setMarkdown]
  )

  // Copy HTML to clipboard
  const handleCopyHtml = useCallback(() => {
    copy(html)
  }, [html, copy])

  // Discord export (free, bypasses paywall)
  const handleDiscordExport = useCallback(async () => {
    const fname = filename?.replace(/\.[^.]+$/, '') || 'document'
    const result = await convertToDiscord(markdown, { filename: `${fname}-discord.md` })
    if (result.success) {
      downloadResult(result)
    }
  }, [markdown, filename])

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
      if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
        if ((e.target as HTMLElement)?.closest('.cm-editor')) return
        setShowShortcuts(s => !s)
      }
      if (e.ctrlKey && e.shiftKey && e.key === 'P') {
        e.preventDefault()
        handleExport('pdf')
      }
      if (e.ctrlKey && e.shiftKey && e.key === 'W') {
        e.preventDefault()
        handleExport('docx')
      }
      if (e.ctrlKey && e.shiftKey && e.key === 'E') {
        e.preventDefault()
        handleExport('xlsx')
      }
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

      {/* Toolbar */}
      <div className="px-6 py-3 border-b border-white/5 bg-[#08081a]/80 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <FileUploadButton onFileLoad={handleFileLoad} />

          <button
            onClick={() => setShowTemplates(true)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white/60 hover:text-white/90 text-sm cursor-pointer transition-all"
          >
            <BookTemplate size={16} />
            Templates
          </button>

          <div className="h-6 w-px bg-white/10" />

          <ExportBar
            onExport={handleExport}
            onDiscordExport={handleDiscordExport}
            isExporting={isExporting}
            exportFormat={exportFormat}
            remaining={remaining}
            error={error}
          />

          <div className="ml-auto flex items-center gap-1">
            {/* Sync scroll toggle */}
            <button
              onClick={() => setSyncScrollEnabled(s => !s)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-all text-xs ${
                syncScrollEnabled
                  ? 'text-violet-400/70 bg-violet-500/10 hover:bg-violet-500/15'
                  : 'text-white/30 hover:text-white/60 hover:bg-white/5'
              }`}
              title={`Sync scroll: ${syncScrollEnabled ? 'ON' : 'OFF'}`}
            >
              <Link2 size={14} />
              <span className="hidden lg:inline">Sync</span>
            </button>

            {/* Preview theme toggle */}
            <button
              onClick={() => setPreviewTheme(t => t === 'dark' ? 'light' : 'dark')}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-white/30 hover:text-white/60 hover:bg-white/5 transition-all text-xs"
              title={`Preview: ${previewTheme} theme`}
            >
              {previewTheme === 'dark' ? <Moon size={14} /> : <Sun size={14} />}
            </button>

            {/* Copy HTML */}
            <button
              onClick={handleCopyHtml}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-white/30 hover:text-white/60 hover:bg-white/5 transition-all text-xs"
              title="Copy HTML to clipboard"
            >
              {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
              <span className="hidden lg:inline">{copied ? 'Copied!' : 'Copy HTML'}</span>
            </button>

            {/* Keyboard shortcuts */}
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
          {filename && (
            <span className="text-[10px] text-white/20 truncate max-w-[200px]">{filename}</span>
          )}
        </div>
        <div className="flex-1 flex items-center justify-between px-4 py-1.5">
          <div className="flex items-center gap-2">
            <Eye size={12} className={discordMode ? 'text-indigo-400/60' : 'text-emerald-400/60'} />
            <span className="text-[11px] font-medium text-white/40 uppercase tracking-wider">
              {discordMode ? 'Discord Preview' : 'Preview'}
            </span>
            {discordMode && (
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-medium uppercase tracking-wider">
                Discord
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {/* Discord preview toggle */}
            <button
              onClick={() => setDiscordMode(!discordMode)}
              className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs transition-all ${
                discordMode
                  ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                  : 'text-white/30 hover:text-white/60 hover:bg-white/5'
              }`}
              title={discordMode ? 'Switch to standard preview' : 'Switch to Discord preview'}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/></svg>
              <span className="hidden sm:inline">{discordMode ? 'ON' : 'OFF'}</span>
            </button>
            <TableOfContents
              markdown={markdown}
              isOpen={showToc}
              onToggle={() => setShowToc(!showToc)}
            />
          </div>
        </div>
      </div>

      {/* Main content — split pane */}
      <div
        ref={containerRef}
        className={`flex-1 flex overflow-hidden ${isDraggingHandle ? 'cursor-col-resize select-none' : ''}`}
      >
        {/* Editor pane */}
        <div
          ref={editorRef}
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
          className={`h-full overflow-hidden transition-colors duration-300 ${
            previewTheme === 'dark' ? 'bg-[#0a0a18]' : 'bg-white'
          }`}
        >
          <MarkdownPreview
            ref={previewRef}
            html={discordMode ? discordHtml : html}
            className={`${previewTheme === 'light' ? 'preview-light' : ''} ${discordMode ? 'discord-preview' : ''}`}
          />
        </div>
      </div>

      <StatusBar
        wordCount={wordCount}
        charCount={charCount}
        filename={filename}
        isProcessing={isProcessing}
      />

      {/* Pro success toast */}
      {verified && (
        <div className="fixed bottom-6 right-6 z-50 animate-slide-up">
          <div className="flex items-center gap-3 px-5 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-2xl shadow-violet-500/30">
            <Check size={18} />
            <div>
              <div className="font-semibold text-sm">Welcome to Pro! 🎉</div>
              <div className="text-xs text-white/70">Unlimited conversions unlocked</div>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <PaywallModal isOpen={showPaywall} onClose={dismissPaywall} />
      <KeyboardShortcuts isOpen={showShortcuts} onClose={() => setShowShortcuts(false)} />
      <TemplateGallery
        isOpen={showTemplates}
        onClose={() => setShowTemplates(false)}
        onSelect={handleTemplateSelect}
      />
    </div>
  )
}

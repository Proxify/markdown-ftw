'use client'

import { useCallback, useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, FileText, Loader2 } from 'lucide-react'
import { importFile, detectFormat, getAcceptString, FORMAT_LABELS } from '@/lib/importers'

interface FileDropZoneProps {
  onFileLoad: (content: string, filename: string) => void
  children: React.ReactNode
}

export function FileDropZone({ onFileLoad, children }: FileDropZoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const [importStatus, setImportStatus] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const dragCountRef = useRef(0)

  const processFile = useCallback(
    async (file: File) => {
      const format = detectFormat(file)
      if (!format) {
        setImportStatus(`Unsupported file: ${file.name}`)
        setTimeout(() => setImportStatus(null), 3000)
        return
      }

      setIsImporting(true)
      setImportStatus(`Converting ${FORMAT_LABELS[format]} to Markdown...`)

      try {
        const result = await importFile(file)
        onFileLoad(result.markdown, file.name.replace(/\.[^.]+$/, '.md'))
        setImportStatus(`Imported ${FORMAT_LABELS[result.format]} successfully`)
        setTimeout(() => setImportStatus(null), 2000)
      } catch (err) {
        console.error('Import error:', err)
        setImportStatus(`Import failed: ${err instanceof Error ? err.message : 'Unknown error'}`)
        setTimeout(() => setImportStatus(null), 4000)
      } finally {
        setIsImporting(false)
      }
    },
    [onFileLoad]
  )

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    dragCountRef.current++
    if (e.dataTransfer?.types?.includes('Files')) {
      setIsDragging(true)
    }
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    dragCountRef.current--
    if (dragCountRef.current === 0) {
      setIsDragging(false)
    }
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragging(false)
      dragCountRef.current = 0

      const files = Array.from(e.dataTransfer?.files || [])
      const supportedFile = files.find((f) => detectFormat(f) !== null)

      if (supportedFile) {
        processFile(supportedFile)
      }
    },
    [processFile]
  )

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) {
        processFile(file)
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    },
    [processFile]
  )

  return (
    <div
      className="relative h-full"
      onDragEnter={handleDragEnter}
      onDragOver={handleDrag}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {children}

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept={getAcceptString()}
        onChange={handleFileInput}
        className="hidden"
        id="file-upload"
      />

      {/* Import status toast */}
      <AnimatePresence>
        {importStatus && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1a1a2e]/95 border border-white/10 backdrop-blur-md shadow-lg"
          >
            {isImporting && <Loader2 size={14} className="text-violet-400 animate-spin" />}
            <span className="text-sm text-white/80">{importStatus}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Drag overlay */}
      <AnimatePresence>
        {isDragging && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-[#0f0f23]/90 backdrop-blur-md border-2 border-dashed border-violet-500/50 rounded-xl"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="flex flex-col items-center gap-3"
            >
              <div className="w-16 h-16 rounded-2xl bg-violet-500/20 flex items-center justify-center">
                <Upload size={28} className="text-violet-400" />
              </div>
              <div className="text-center">
                <p className="text-white font-medium">Drop your file to convert</p>
                <p className="text-white/40 text-sm">
                  MD, HTML, Word, Excel, PowerPoint, PDF
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function FileUploadButton({
  onFileLoad,
}: {
  onFileLoad: (content: string, filename: string) => void
}) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isImporting, setIsImporting] = useState(false)

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsImporting(true)
    try {
      const result = await importFile(file)
      onFileLoad(result.markdown, file.name.replace(/\.[^.]+$/, '.md'))
    } catch (err) {
      console.error('Import error:', err)
    } finally {
      setIsImporting(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept={getAcceptString()}
        onChange={handleFile}
        className="hidden"
        id="file-upload-btn"
      />
      <label
        htmlFor="file-upload-btn"
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white/60 hover:text-white/90 text-sm cursor-pointer transition-all"
      >
        {isImporting ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <FileText size={16} />
        )}
        Open File
      </label>
    </>
  )
}

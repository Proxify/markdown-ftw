'use client'

import { useCallback, useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, FileText } from 'lucide-react'

interface FileDropZoneProps {
  onFileLoad: (content: string, filename: string) => void
  children: React.ReactNode
}

export function FileDropZone({ onFileLoad, children }: FileDropZoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const dragCountRef = useRef(0)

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
      const mdFile = files.find(
        (f) =>
          f.name.endsWith('.md') ||
          f.name.endsWith('.markdown') ||
          f.name.endsWith('.txt') ||
          f.type === 'text/markdown' ||
          f.type === 'text/plain'
      )

      if (mdFile) {
        readFile(mdFile)
      }
    },
    [onFileLoad] // eslint-disable-line react-hooks/exhaustive-deps
  )

  const readFile = useCallback(
    (file: File) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        const content = e.target?.result as string
        if (content) {
          onFileLoad(content, file.name)
        }
      }
      reader.readAsText(file)
    },
    [onFileLoad]
  )

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) {
        readFile(file)
      }
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    },
    [readFile]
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
        accept=".md,.markdown,.txt,.text"
        onChange={handleFileInput}
        className="hidden"
        id="file-upload"
      />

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
                <p className="text-white font-medium">Drop your Markdown file</p>
                <p className="text-white/40 text-sm">.md, .markdown, or .txt</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function FileUploadButton({ onFileLoad }: { onFileLoad: (content: string, filename: string) => void }) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (ev) => {
        const content = ev.target?.result as string
        if (content) onFileLoad(content, file.name)
      }
      reader.readAsText(file)
    }
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".md,.markdown,.txt"
        onChange={handleFile}
        className="hidden"
        id="file-upload-btn"
      />
      <label
        htmlFor="file-upload-btn"
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white/60 hover:text-white/90 text-sm cursor-pointer transition-all"
      >
        <FileText size={16} />
        Open File
      </label>
    </>
  )
}

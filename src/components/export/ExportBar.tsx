'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FileText,
  FileType,
  Table,
  Presentation,
  Code,
  Download,
  Loader2,
  ChevronDown,
  Check,
  AlertCircle,
  Settings,
} from 'lucide-react'
import type { ExportFormat, ExportOptions } from '@/types'
import { FORMAT_INFO } from '@/lib/converters'

interface ExportBarProps {
  onExport: (format: ExportFormat, options?: Partial<ExportOptions>) => void
  onDiscordExport?: () => void
  isExporting: boolean
  exportFormat: ExportFormat | null
  remaining: number | null
  error: string | null
}

const FORMAT_ICONS: Record<ExportFormat, React.ReactNode> = {
  pdf: <FileText size={18} />,
  docx: <FileType size={18} />,
  xlsx: <Table size={18} />,
  pptx: <Presentation size={18} />,
  html: <Code size={18} />,
}

const FORMAT_COLORS: Record<ExportFormat, string> = {
  pdf: 'from-red-500/20 to-red-600/10 border-red-500/30 hover:border-red-400/50',
  docx: 'from-blue-500/20 to-blue-600/10 border-blue-500/30 hover:border-blue-400/50',
  xlsx: 'from-green-500/20 to-green-600/10 border-green-500/30 hover:border-green-400/50',
  pptx: 'from-orange-500/20 to-orange-600/10 border-orange-500/30 hover:border-orange-400/50',
  html: 'from-violet-500/20 to-violet-600/10 border-violet-500/30 hover:border-violet-400/50',
}

const FORMAT_ICON_COLORS: Record<ExportFormat, string> = {
  pdf: 'text-red-400',
  docx: 'text-blue-400',
  xlsx: 'text-green-400',
  pptx: 'text-orange-400',
  html: 'text-violet-400',
}

export function ExportBar({ onExport, onDiscordExport, isExporting, exportFormat, remaining, error }: ExportBarProps) {
  const [showOptions, setShowOptions] = useState(false)
  const [pageSize, setPageSize] = useState<'a4' | 'letter'>('letter')
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait')

  const formats: ExportFormat[] = ['pdf', 'docx', 'xlsx', 'pptx', 'html']

  return (
    <div className="flex flex-col gap-3">
      {/* Export buttons */}
      <div className="flex items-center gap-2 flex-wrap">
        {formats.map((format) => {
          const info = FORMAT_INFO[format]
          const isActive = exportFormat === format
          return (
            <motion.button
              key={format}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onExport(format, { pageSize, orientation })}
              disabled={isExporting}
              className={`
                relative flex items-center gap-2 px-4 py-2.5 rounded-xl
                bg-gradient-to-br ${FORMAT_COLORS[format]}
                border backdrop-blur-sm
                transition-all duration-200
                disabled:opacity-50 disabled:cursor-not-allowed
                cursor-pointer group
              `}
            >
              <span className={`${FORMAT_ICON_COLORS[format]} transition-colors`}>
                {isActive && isExporting ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  FORMAT_ICONS[format]
                )}
              </span>
              <span className="text-sm font-medium text-white/90 group-hover:text-white">
                {info.label}
              </span>
              <Download size={14} className="text-white/40 group-hover:text-white/70 transition-colors" />
            </motion.button>
          )
        })}

        {/* Discord export (free, no paywall) */}
        {onDiscordExport && (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onDiscordExport}
            disabled={isExporting}
            className="relative flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-br from-indigo-500/20 to-indigo-600/10 border border-indigo-500/30 hover:border-indigo-400/50 backdrop-blur-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer group"
          >
            <span className="text-indigo-400 transition-colors">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/></svg>
            </span>
            <span className="text-sm font-medium text-white/90 group-hover:text-white">Discord</span>
            <Download size={14} className="text-white/40 group-hover:text-white/70 transition-colors" />
          </motion.button>
        )}

        {/* Options toggle */}
        <button
          onClick={() => setShowOptions(!showOptions)}
          className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-white/10 hover:border-white/20 text-white/50 hover:text-white/80 transition-all"
        >
          <Settings size={16} />
          <ChevronDown size={14} className={`transition-transform ${showOptions ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Options panel */}
      <AnimatePresence>
        {showOptions && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="flex items-center gap-4 px-4 py-3 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-2">
                <span className="text-xs text-white/50 uppercase tracking-wider">Page</span>
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(e.target.value as 'a4' | 'letter')}
                  className="bg-white/10 border border-white/10 rounded-lg px-2 py-1 text-sm text-white/80 cursor-pointer focus:outline-none focus:border-violet-500/50"
                >
                  <option value="letter">Letter</option>
                  <option value="a4">A4</option>
                  <option value="legal">Legal</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-white/50 uppercase tracking-wider">Orientation</span>
                <select
                  value={orientation}
                  onChange={(e) => setOrientation(e.target.value as 'portrait' | 'landscape')}
                  className="bg-white/10 border border-white/10 rounded-lg px-2 py-1 text-sm text-white/80 cursor-pointer focus:outline-none focus:border-violet-500/50"
                >
                  <option value="portrait">Portrait</option>
                  <option value="landscape">Landscape</option>
                </select>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Status bar */}
      <div className="flex items-center justify-between">
        {error && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 text-red-400 text-sm"
          >
            <AlertCircle size={14} />
            {error}
          </motion.div>
        )}
        {remaining !== null && remaining !== Infinity && (
          <div className="text-xs text-white/30">
            {remaining} free conversion{remaining !== 1 ? 's' : ''} remaining
          </div>
        )}
      </div>
    </div>
  )
}

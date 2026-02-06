'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { X, Keyboard } from 'lucide-react'

interface KeyboardShortcutsProps {
  isOpen: boolean
  onClose: () => void
}

const shortcuts = [
  { category: 'Editor', items: [
    { keys: ['Ctrl', 'Z'], action: 'Undo' },
    { keys: ['Ctrl', 'Shift', 'Z'], action: 'Redo' },
    { keys: ['Ctrl', 'F'], action: 'Find' },
    { keys: ['Ctrl', 'H'], action: 'Find & Replace' },
    { keys: ['Ctrl', 'A'], action: 'Select All' },
    { keys: ['Tab'], action: 'Indent' },
    { keys: ['Shift', 'Tab'], action: 'Unindent' },
    { keys: ['Ctrl', 'D'], action: 'Select Word' },
  ]},
  { category: 'File', items: [
    { keys: ['Ctrl', 'S'], action: 'Save (coming soon)' },
    { keys: ['Ctrl', 'O'], action: 'Open File' },
  ]},
  { category: 'Export', items: [
    { keys: ['Ctrl', 'Shift', 'P'], action: 'Export PDF' },
    { keys: ['Ctrl', 'Shift', 'W'], action: 'Export Word' },
    { keys: ['Ctrl', 'Shift', 'E'], action: 'Export Excel' },
    { keys: ['Ctrl', 'Shift', 'H'], action: 'Export HTML' },
  ]},
]

export function KeyboardShortcuts({ isOpen, onClose }: KeyboardShortcutsProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
          >
            <div className="w-full max-w-lg bg-[#0f0f23] border border-white/10 rounded-2xl p-6 shadow-2xl">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <Keyboard size={18} className="text-violet-400" />
                  <h2 className="text-lg font-semibold text-white">Keyboard Shortcuts</h2>
                </div>
                <button onClick={onClose} className="text-white/30 hover:text-white/70">
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-5">
                {shortcuts.map(group => (
                  <div key={group.category}>
                    <h3 className="text-xs uppercase tracking-wider text-white/30 font-medium mb-2">
                      {group.category}
                    </h3>
                    <div className="space-y-1">
                      {group.items.map(item => (
                        <div
                          key={item.action}
                          className="flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-white/5"
                        >
                          <span className="text-sm text-white/60">{item.action}</span>
                          <div className="flex items-center gap-1">
                            {item.keys.map((key, i) => (
                              <span key={i}>
                                <kbd className="inline-block px-2 py-0.5 rounded bg-white/10 border border-white/10 text-xs text-white/70 font-mono">
                                  {key}
                                </kbd>
                                {i < item.keys.length - 1 && (
                                  <span className="text-white/20 mx-0.5">+</span>
                                )}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-3 border-t border-white/5 text-center text-xs text-white/20">
                Press <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white/50 font-mono">?</kbd> to toggle
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

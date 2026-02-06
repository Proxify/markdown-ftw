'use client'

import { motion } from 'framer-motion'
import { Sparkles, Github, ExternalLink } from 'lucide-react'

export function Header() {
  return (
    <header className="flex items-center justify-between px-6 py-3 border-b border-white/5 bg-[#0a0a1a]/80 backdrop-blur-xl">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex items-center gap-3"
      >
        {/* Logo */}
        <div className="relative">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-violet-500/20">
            <span className="text-white font-bold text-lg">M</span>
          </div>
          <motion.div
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-violet-400"
          />
        </div>

        <div>
          <h1 className="text-lg font-bold text-white tracking-tight">
            Markdown<span className="text-violet-400">FTW</span>
          </h1>
          <p className="text-[10px] text-white/30 -mt-0.5 tracking-wider uppercase">
            Convert anything. Client-side.
          </p>
        </div>
      </motion.div>

      <div className="flex items-center gap-3">
        <motion.a
          href="https://markdownftw.com"
          target="_blank"
          rel="noopener noreferrer"
          whileHover={{ scale: 1.05 }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-white/40 hover:text-white/70 transition-colors"
        >
          <ExternalLink size={12} />
          markdownftw.com
        </motion.a>

        <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 border border-violet-500/20">
          <Sparkles size={12} className="text-violet-400" />
          <span className="text-[11px] text-violet-300 font-medium">100% Browser</span>
        </div>
      </div>
    </header>
  )
}

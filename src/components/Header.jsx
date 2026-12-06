import { motion } from 'framer-motion'
import { Sparkles, FileSearch } from 'lucide-react'

export default function Header() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="flex flex-col items-center text-center"
    >
      <div className="glass glass-soft glass-highlight mb-5 flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-white/90">
        <Sparkles className="h-3.5 w-3.5 text-brand" />
        <span>Powered by Google Gemini</span>
      </div>

      <div className="flex items-center gap-3">
        <span className="glass flex h-12 w-12 items-center justify-center rounded-2xl">
          <FileSearch className="h-6 w-6 text-brand" />
        </span>
        <h1 className="text-readable text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          Resume<span className="text-brand">IQ</span>
        </h1>
      </div>

      <p className="text-readable mt-3 max-w-xl text-sm font-medium text-white/85 sm:text-base">
        AI-Powered Resume Analyzer by Muzammil Khan
      </p>
    </motion.header>
  )
}

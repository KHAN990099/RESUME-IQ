import { useState } from 'react'
import { motion } from 'framer-motion'
import { Clipboard, Check, Mail, RefreshCw, Sparkles } from 'lucide-react'
import Spinner from './Spinner.jsx'

/**
 * Tab 2 -- displays the AI-generated cover letter with a copy-to-clipboard
 * action, a loading state and a "generate / regenerate" control.
 */
export default function CoverLetterTab({ coverLetter, loading, onGenerate }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    if (!coverLetter) return
    try {
      await navigator.clipboard.writeText(coverLetter)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback for browsers where the async clipboard is unavailable.
      const textarea = document.createElement('textarea')
      textarea.value = coverLetter
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass glass-soft glass-highlight rounded-3xl p-5 sm:p-6"
    >
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/30 bg-gradient-to-br from-orange-400/25 to-orange-500/10">
            <Mail className="h-4 w-4 text-white" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-white sm:text-base">
              Cover Letter
            </h3>
            <p className="text-xs text-orange-900">
              Tailored to the job description you provided.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onGenerate}
            disabled={loading}
            className="btn-ghost text-xs sm:text-sm"
          >
            {loading ? (
              <Spinner label="Generating..." />
            ) : (
              <>
                <RefreshCw className="h-4 w-4" />
                {coverLetter ? 'Regenerate' : 'Generate'}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleCopy}
            disabled={!coverLetter || loading}
            className="btn-primary px-4 py-3 text-xs sm:text-sm"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" />
                Copied!
              </>
            ) : (
              <>
                <Clipboard className="h-4 w-4" />
                Copy
              </>
            )}
          </button>
        </div>
      </div>

      {loading && !coverLetter ? (
        <LoadingBlock label="Drafting your cover letter..." />
      ) : coverLetter ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="glass-input max-h-[26rem] overflow-y-auto whitespace-pre-wrap rounded-2xl border-orange-900/15 bg-white/35 p-4 text-sm leading-relaxed text-orange-950"
        >
          {coverLetter}
        </motion.div>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-white/30 bg-white/5 px-6 py-12 text-center">
          <Sparkles className="h-7 w-7 text-brand" />
          <p className="text-sm text-orange-900">
            No cover letter yet. Generate one from your resume and job
            description.
          </p>
        </div>
      )}
    </motion.div>
  )
}

function LoadingBlock({ label }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-white/30 bg-white/5 px-6 py-12 text-center">
      <Spinner className="h-7 w-7" />
      <p className="text-sm text-orange-900">{label}</p>
    </div>
  )
}

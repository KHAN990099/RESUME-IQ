import { useCallback, useRef, useState } from 'react'
import { FileUp, FileText, X, Loader2 } from 'lucide-react'
import { extractText } from '../utils/pdf.js'

const ACCEPTED = '.pdf,.txt,.md,application/pdf,text/plain'
const MAX_SIZE_MB = 10

/**
 * Resume upload control: click-to-browse + drag-and-drop.
 * Reads the file client-side and pushes the extracted text up to the parent.
 */
export default function ResumeUpload({ onText, disabled = false }) {
  const inputRef = useRef(null)
  const [status, setStatus] = useState({ type: 'idle' }) // idle | loading | done | error

  const handleFile = useCallback(
    async (file) => {
      if (!file || disabled) return

      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        setStatus({ type: 'error', message: `File too large (max ${MAX_SIZE_MB}MB).` })
        return
      }

      setStatus({ type: 'loading' })
      try {
        const text = await extractText(file)
        if (!text.trim()) {
          setStatus({
            type: 'error',
            message: 'No text could be extracted from this file.',
          })
          return
        }
        onText(text)
        setStatus({ type: 'done', name: file.name, chars: text.length })
      } catch (error) {
        setStatus({
          type: 'error',
          message: error?.message || 'Failed to read the file.',
        })
      }
    },
    [disabled, onText],
  )

  const onDrop = useCallback(
    (event) => {
      event.preventDefault()
      const file = event.dataTransfer?.files?.[0]
      if (file) handleFile(file)
    },
    [handleFile],
  )

  return (
    <div className="mt-2">
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
        className="glass-soft flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-brand/40 px-4 py-4 text-center transition hover:border-brand/70 hover:bg-white/60"
      >
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={disabled || status.type === 'loading'}
          className="btn-ghost w-full text-xs sm:text-sm"
        >
          {status.type === 'loading' ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Reading file...
            </>
          ) : (
            <>
              <FileUp className="h-4 w-4 text-brand" />
              Upload Resume (PDF / TXT)
            </>
          )}
        </button>
        <p className="text-[11px] text-ink-faint">
          or drag &amp; drop here · max {MAX_SIZE_MB}MB
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) handleFile(file)
          // Reset so the same file can be picked again.
          e.target.value = ''
        }}
      />

      {/* Status line */}
      {status.type === 'done' && (
        <div className="mt-2 flex items-center gap-2 rounded-xl bg-emerald-500/15 px-3 py-2 text-xs">
          <FileText className="h-3.5 w-3.5 flex-shrink-0 text-emerald-700" />
          <span className="flex-1 truncate text-emerald-900">
            {status.name} · {status.chars.toLocaleString()} chars loaded
          </span>
          <button
            type="button"
            onClick={() => setStatus({ type: 'idle' })}
            className="rounded-full p-0.5 text-emerald-800 hover:bg-emerald-500/20"
            aria-label="Clear upload status"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}
      {status.type === 'error' && (
        <div className="mt-2 flex items-center gap-2 rounded-xl bg-red-500/15 px-3 py-2 text-xs text-red-800">
          <span className="flex-1 truncate">{status.message}</span>
          <button
            type="button"
            onClick={() => setStatus({ type: 'idle' })}
            className="rounded-full p-0.5 hover:bg-red-500/20"
            aria-label="Dismiss error"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  )
}

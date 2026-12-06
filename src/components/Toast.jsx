import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, X } from 'lucide-react'

/**
 * Red error toast stack pinned to the top of the viewport.
 * Each toast animates in/out and can be dismissed manually.
 */
export default function ToastStack({ toasts = [], onDismiss }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex flex-col items-center gap-3 px-4">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            layout
            initial={{ opacity: 0, y: -24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.95 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="glass-highlight pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-2xl border border-red-400/60 bg-red-600/90 px-4 py-3 backdrop-blur-xl shadow-lg"
            role="alert"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-white" />
            <p className="flex-1 text-sm font-medium text-white">{toast.message}</p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-full p-1 text-white/80 transition hover:bg-white/20 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

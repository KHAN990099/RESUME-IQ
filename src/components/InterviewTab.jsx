import { motion } from 'framer-motion'
import { Cpu, Users, Target, RefreshCw, MessageSquareQuote } from 'lucide-react'
import Spinner from './Spinner.jsx'

const GROUPS = [
  {
    key: 'technical',
    title: 'Technical Questions',
    icon: Cpu,
    ring: 'from-purple-400/40 to-purple-500/20',
    iconClass: 'text-purple-800',
  },
  {
    key: 'behavioral',
    title: 'Behavioral Questions',
    icon: Users,
    ring: 'from-emerald-400/40 to-emerald-500/20',
    iconClass: 'text-emerald-800',
  },
  {
    key: 'gap',
    title: 'Gap-Probing Questions',
    icon: Target,
    ring: 'from-red-400/40 to-red-500/20',
    iconClass: 'text-red-800',
  },
]

/**
 * Tab 3 -- interview preparation questions split into technical,
 * behavioral and gap-probing categories.
 */
export default function InterviewTab({ questions, loading, onGenerate }) {
  const data = questions || {}
  const hasAny = GROUPS.some((group) => (data[group.key] || []).length > 0)

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass glass-soft glass-highlight rounded-3xl p-5 sm:p-6"
    >
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/50 bg-gradient-to-br from-orange-400/40 to-orange-500/20">
            <MessageSquareQuote className="h-4 w-4 text-orange-800" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-ink sm:text-base">
              Interview Questions
            </h3>
            <p className="text-xs text-ink-soft">
              Practise the questions most likely to come up.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onGenerate}
          disabled={loading}
          className="btn-ghost w-full text-xs sm:w-auto sm:text-sm"
        >
          {loading ? (
            <Spinner label="Generating..." />
          ) : (
            <>
              <RefreshCw className="h-4 w-4" />
              {hasAny ? 'Regenerate' : 'Generate'}
            </>
          )}
        </button>
      </div>

      {loading && !hasAny ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-ink/20 bg-white/40 px-6 py-12 text-center">
          <Spinner className="h-7 w-7" />
          <p className="text-sm text-ink-soft">Preparing your questions...</p>
        </div>
      ) : hasAny ? (
        <div className="space-y-4">
          {GROUPS.map((group) => {
            const list = data[group.key] || []
            if (list.length === 0) return null

            return (
              <motion.div
                key={group.key}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="glass-soft glass-highlight rounded-2xl p-4"
              >
                <div className="mb-3 flex items-center gap-2.5">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-lg border border-white/50 bg-gradient-to-br ${group.ring}`}
                  >
                    <group.icon className={`h-4 w-4 ${group.iconClass}`} />
                  </span>
                  <h4 className="text-sm font-semibold text-ink">{group.title}</h4>
                  <span className="ml-auto text-[11px] text-ink-soft">
                    {list.length} Qs
                  </span>
                </div>

                <ol className="space-y-2.5">
                  {list.map((question, index) => (
                    <motion.li
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.04 }}
                      className="flex items-start gap-3 text-sm leading-relaxed text-ink"
                    >
                      <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-brand/80 text-[11px] font-bold text-white">
                        {index + 1}
                      </span>
                      <span>{question}</span>
                    </motion.li>
                  ))}
                </ol>
              </motion.div>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-ink/20 bg-white/40 px-6 py-12 text-center">
          <MessageSquareQuote className="h-7 w-7 text-brand" />
          <p className="text-sm text-ink-soft">
            No questions yet. Generate a tailored set based on your resume and
            the role.
          </p>
        </div>
      )}
    </motion.div>
  )
}

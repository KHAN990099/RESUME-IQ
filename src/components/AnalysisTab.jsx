import { motion } from 'framer-motion'
import {
  ThumbsUp,
  AlertTriangle,
  Lightbulb,
  Rocket,
  BookOpen,
  TrendingUp,
} from 'lucide-react'
import MatchScore from './MatchScore.jsx'

/** Priority -> tag colour mapping for the missing-skills list. */
const PRIORITY_STYLES = {
  high: {
    label: 'High',
    className: 'border-red-300/80 bg-red-200/80 text-red-950',
  },
  medium: {
    label: 'Medium',
    className: 'border-amber-300/80 bg-amber-200/85 text-amber-950',
  },
  low: {
    label: 'Low',
    className: 'border-emerald-300/80 bg-emerald-200/85 text-emerald-950',
  },
}

const normalizePriority = (priority) => {
  const value = String(priority || '').toLowerCase()
  if (value.startsWith('h')) return 'high'
  if (value.startsWith('l')) return 'low'
  return 'medium'
}

export default function AnalysisTab({ analysis }) {
  const {
    matchScore = 0,
    strengths = [],
    missingSkills = [],
    improvements = [],
    projectIdeas = [],
  } = analysis || {}

  return (
    <div className="space-y-5">
      {/* Match score */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="glass glass-soft glass-highlight flex flex-col items-center gap-6 rounded-3xl p-6 sm:flex-row sm:justify-center sm:gap-12"
      >
        <MatchScore score={matchScore} />
        <div className="hidden h-32 w-px bg-white/25 sm:block" />
        <dl className="grid w-full grid-cols-2 gap-3 sm:w-auto sm:grid-cols-1 sm:gap-4">
          <StatChip label="Strengths" value={strengths.length} icon={ThumbsUp} />
          <StatChip
            label="Skill gaps"
            value={missingSkills.length}
            icon={AlertTriangle}
          />
          <StatChip
            label="Improvements"
            value={improvements.length}
            icon={TrendingUp}
          />
        </dl>
      </motion.div>

      {/* Strengths -- green-ish glass card */}
      <SectionShell
        icon={ThumbsUp}
        title="Strengths"
        tone="emerald"
        empty="No strengths detected."
        items={strengths}
      />

      {/* Missing skills + learning resources */}
      <SectionShell icon={AlertTriangle} title="Missing Skills & Gaps" tone="red">
        {missingSkills.length === 0 ? (
          <EmptyRow text="No missing skills detected — great alignment!" />
        ) : (
          <ul className="space-y-3">
            {missingSkills.map((item, index) => {
              const skill = typeof item === 'string' ? item : item?.skill
              const resource = typeof item === 'string' ? null : item?.resource
              const priority = normalizePriority(
                typeof item === 'string' ? 'medium' : item?.priority,
              )
              const tag = PRIORITY_STYLES[priority]

              return (
                <motion.li
                  key={`${skill}-${index}`}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.04 }}
                  className="glass-soft rounded-2xl p-3.5"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-orange-950">{skill}</span>
                    <span className={`pill ${tag.className}`}>{tag.label}</span>
                  </div>
                  {resource ? (
                    <p className="mt-2 flex items-start gap-2 text-xs text-orange-900">
                      <BookOpen className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-brand" />
                      <span>
                        <span className="font-semibold text-orange-950">
                          Learning resource:{' '}
                        </span>
                        {resource}
                      </span>
                    </p>
                  ) : null}
                </motion.li>
              )
            })}
          </ul>
        )}
      </SectionShell>

      {/* Improvement suggestions */}
      <SectionShell
        icon={Lightbulb}
        title="Improvement Suggestions"
        tone="amber"
        empty="No suggestions."
        items={improvements}
      />

      {/* Project ideas */}
      <SectionShell
        icon={Rocket}
        title="Project Ideas"
        tone="purple"
        empty="No project ideas."
        items={projectIdeas}
      />
    </div>
  )
}

/* ---------------------------------------------------------------- */

const TONE_RING = {
  emerald: 'from-emerald-400/25 to-emerald-500/10',
  red: 'from-red-400/25 to-red-500/10',
  amber: 'from-amber-400/25 to-amber-500/10',
  purple: 'from-purple-400/25 to-purple-500/10',
  brand: 'from-orange-400/25 to-orange-500/10',
}

/**
 * Generic glass section card. Renders `items` as an animated bullet list
 * when provided, otherwise renders `children` (used for missing skills).
 */
function SectionShell({ icon: Icon, title, tone = 'brand', items, children, empty }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass glass-soft glass-highlight rounded-3xl p-5"
    >
      <div className="mb-4 flex items-center gap-2.5">
        <span
          className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${TONE_RING[tone]} border border-white/30`}
        >
          <Icon className="h-4 w-4 text-white" />
        </span>
        <h3 className="text-sm font-semibold text-orange-950 sm:text-base">{title}</h3>
      </div>

      {children ??
        (items && items.length > 0 ? (
          <ul className="space-y-2.5">
            {items.map((text, index) => (
              <motion.li
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="flex items-start gap-2.5 text-sm leading-relaxed text-orange-950"
              >
                <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-brand" />
                <span>{text}</span>
              </motion.li>
            ))}
          </ul>
        ) : (
          <EmptyRow text={empty || 'Nothing to show.'} />
        ))}
    </motion.div>
  )
}

function EmptyRow({ text }) {
  return <p className="text-sm italic text-orange-900">{text}</p>
}

function StatChip({ label, value, icon: Icon }) {
  return (
    <div className="glass-soft flex items-center gap-3 rounded-2xl px-4 py-3">
      <Icon className="h-4 w-4 flex-shrink-0 text-brand" />
      <div>
        <dt className="text-[11px] uppercase tracking-wide text-orange-900">{label}</dt>
        <dd className="text-lg font-bold leading-tight text-orange-950">{value}</dd>
      </div>
    </div>
  )
}

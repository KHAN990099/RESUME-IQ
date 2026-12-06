import { motion } from 'framer-motion'
import { Target } from 'lucide-react'

/**
 * Circular progress indicator for the Job Match Score.
 * Colour shifts red -> amber -> green as the score improves.
 */
export default function MatchScore({ score = 0, label = 'Job Match Score' }) {
  const value = Math.max(0, Math.min(100, Math.round(Number(score) || 0)))

  const size = 184
  const strokeWidth = 14
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (value / 100) * circumference

  const { from, to, text } =
    value >= 75
      ? { from: '#4ade80', to: '#16a34a', text: 'text-emerald-800' }
      : value >= 50
        ? { from: '#fcd34d', to: '#f59e0b', text: 'text-amber-800' }
        : { from: '#fb7185', to: '#ef4444', text: 'text-red-800' }

  const verdict =
    value >= 75 ? 'Strong match' : value >= 50 ? 'Decent match' : 'Needs work'

  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
        >
          <defs>
            <linearGradient id="matchScoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={from} />
              <stop offset="100%" stopColor={to} />
            </linearGradient>
          </defs>

          {/* Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.25)"
            strokeWidth={strokeWidth}
          />

          {/* Progress */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="url(#matchScoreGradient)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
        </svg>

        {/* Center readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className={`text-4xl font-extrabold ${text}`}
          >
            {value}%
          </motion.span>
          <span className="mt-0.5 text-xs font-semibold uppercase tracking-wide text-orange-900">
            {verdict}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 text-sm font-semibold text-orange-950">
        <Target className="h-4 w-4 text-brand" />
        {label}
      </div>
    </div>
  )
}

import { motion } from 'framer-motion'
import { BarChart3, Mail, MessageSquareQuote } from 'lucide-react'
import AnalysisTab from './AnalysisTab.jsx'
import CoverLetterTab from './CoverLetterTab.jsx'
import InterviewTab from './InterviewTab.jsx'

const TABS = [
  { id: 'analysis', label: 'Analysis', icon: BarChart3 },
  { id: 'coverLetter', label: 'Cover Letter', icon: Mail },
  { id: 'interview', label: 'Interview Qs', icon: MessageSquareQuote },
]

/**
 * Tabbed results surface. Tab state is owned by the parent so the app can
 * reset to "Analysis" after a fresh run.
 */
export default function ResultsSection({
  activeTab,
  onTabChange,
  analysis,
  coverLetter,
  coverLetterLoading,
  onGenerateCoverLetter,
  interview,
  interviewLoading,
  onGenerateInterview,
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="glass glass-strong glass-highlight rounded-3xl p-4 sm:p-6"
    >
      {/* Tab bar */}
      <div
        role="tablist"
        aria-label="Resume analysis sections"
        className="glass-soft no-scrollbar mb-5 flex gap-1 overflow-x-auto rounded-2xl p-1"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={isActive}
              onClick={() => onTabChange(tab.id)}
              className={`relative flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors duration-300 sm:text-sm ${
                isActive ? 'text-white' : 'text-white/70 hover:text-white'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="activeTabPill"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-brand-soft to-brand shadow-glow"
                />
              )}
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Tab panels */}
      <div role="tabpanel">
        {activeTab === 'analysis' && <AnalysisTab analysis={analysis} />}

        {activeTab === 'coverLetter' && (
          <CoverLetterTab
            coverLetter={coverLetter}
            loading={coverLetterLoading}
            onGenerate={onGenerateCoverLetter}
          />
        )}

        {activeTab === 'interview' && (
          <InterviewTab
            questions={interview}
            loading={interviewLoading}
            onGenerate={onGenerateInterview}
          />
        )}
      </div>
    </motion.section>
  )
}

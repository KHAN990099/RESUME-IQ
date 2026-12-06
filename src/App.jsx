import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { BrainCircuit, ScanSearch } from 'lucide-react'

import Background from './components/Background.jsx'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import InputPanel from './components/InputPanel.jsx'
import ResultsSection from './components/ResultsSection.jsx'
import ToastStack from './components/Toast.jsx'
import Spinner from './components/Spinner.jsx'
import { SAMPLE_RESUME, SAMPLE_JOB_DESCRIPTION } from './data/sampleData.js'

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

/** POST JSON and surface a readable error message on failure. */
async function postJSON(url, body, retries = 2) {
  // In production, VITE_API_URL points to the Render backend.
  // In dev, it falls back to relative paths handled by the Vite proxy.
  const base = import.meta.env.VITE_API_URL || ''
  const fullUrl = `${base}${url}`

  let lastError
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(fullUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        const message =
          data?.error || data?.message || `Request failed with status ${response.status}.`
        throw new Error(message)
      }

      return data ?? {}
    } catch (error) {
      lastError = error
      // Retry on network errors (Failed to fetch) — often a cold start on free tiers.
      const isNetworkError =
        error.message === 'Failed to fetch' ||
        error.name === 'TypeError' ||
        /network|fetch/i.test(error.message)
      if (isNetworkError && attempt < retries) {
        await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)))
        continue
      }
      break
    }
  }
  throw lastError
}

/** Coerce an unknown value into a clean array of non-empty strings. */
const toArray = (value) => {
  if (Array.isArray(value)) return value.filter(Boolean)
  if (typeof value === 'string' && value.trim()) {
    return value
      .split(/\n+/)
      .map((line) => line.replace(/^[-*\u2022\d.)\s]+/, '').trim())
      .filter(Boolean)
  }
  return []
}

/** Normalise the /api/analyze payload into a predictable shape. */
const normalizeAnalysis = (raw = {}) => ({
  matchScore:
    raw.matchScore ?? raw.match_score ?? raw.score ?? raw.matchPercentage ?? 0,
  strengths: toArray(raw.strengths ?? raw.keyStrengths ?? raw.key_strengths),
  missingSkills: toArray(
    raw.missingSkills ?? raw.missing_skills ?? raw.gaps ?? raw.skillGaps,
  ).map((item) => {
    if (typeof item === 'string') {
      return { skill: item, priority: 'medium', resource: null }
    }
    return {
      skill: item?.skill ?? item?.name ?? String(item),
      priority: item?.priority ?? 'medium',
      resource:
        item?.resource ??
        item?.learningResource ??
        item?.learning_resource ??
        null,
    }
  }),
  improvements: toArray(
    raw.improvements ?? raw.suggestions ?? raw.improvementSuggestions,
  ),
  projectIdeas: toArray(raw.projectIdeas ?? raw.project_ideas ?? raw.projects),
})

const normalizeInterview = (raw = {}) => ({
  technical: toArray(
    raw.technical ?? raw.technicalQuestions ?? raw.technical_questions,
  ),
  behavioral: toArray(
    raw.behavioral ?? raw.behavioralQuestions ?? raw.behavioral_questions,
  ),
  gap: toArray(
    raw.gap ??
      raw.gapProbing ??
      raw.gap_probing ??
      raw.gapQuestions ??
      raw.gap_questions,
  ),
})

const extractCoverLetter = (raw) => {
  if (typeof raw === 'string') return raw
  return (
    raw?.coverLetter ??
    raw?.cover_letter ??
    raw?.text ??
    raw?.letter ??
    raw?.content ??
    ''
  )
}

const ANALYZE_STEPS = [
  'Reading your resume...',
  'Matching against the job description...',
  'Scoring skill overlap...',
  'Preparing recommendations...',
]

/* ------------------------------------------------------------------ */
/* App                                                                 */
/* ------------------------------------------------------------------ */

export default function App() {
  const [resume, setResume] = useState('')
  const [jobDescription, setJobDescription] = useState('')

  const [loading, setLoading] = useState(false)
  const [hasResults, setHasResults] = useState(false)
  const [analysis, setAnalysis] = useState(null)
  const [activeTab, setActiveTab] = useState('analysis')

  const [coverLetter, setCoverLetter] = useState(null)
  const [coverLetterLoading, setCoverLetterLoading] = useState(false)

  const [interview, setInterview] = useState(null)
  const [interviewLoading, setInterviewLoading] = useState(false)

  const [toasts, setToasts] = useState([])
  const [stepIndex, setStepIndex] = useState(0)

  // Prevents duplicate lazy generation (also guards StrictMode double-effects).
  const generatedRef = useRef({ coverLetter: false, interview: false })

  /* ----------------------------- Toasts ---------------------------- */

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const pushToast = useCallback(
    (message) => {
      const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`
      setToasts((current) => [...current, { id, message }])
      setTimeout(() => dismissToast(id), 5000)
    },
    [dismissToast],
  )

  /* --------------------- Rotating loader steps --------------------- */

  useEffect(() => {
    if (!loading) {
      setStepIndex(0)
      return undefined
    }
    const interval = setInterval(() => {
      setStepIndex((index) => (index + 1) % ANALYZE_STEPS.length)
    }, 1600)
    return () => clearInterval(interval)
  }, [loading])

  /* --------------------------- Actions ----------------------------- */

  const handleLoadSample = useCallback(() => {
    setResume(SAMPLE_RESUME)
    setJobDescription(SAMPLE_JOB_DESCRIPTION)
  }, [])

  const handleClear = useCallback(() => {
    setResume('')
    setJobDescription('')
  }, [])

  const handleAnalyze = useCallback(async () => {
    if (!resume.trim() || !jobDescription.trim()) {
      pushToast('Please provide both your resume and the job description.')
      return
    }

    setLoading(true)
    setHasResults(false)
    setCoverLetter(null)
    setInterview(null)
    generatedRef.current = { coverLetter: false, interview: false }
    setActiveTab('analysis')

    try {
      const data = await postJSON('/api/analyze', { resume, jobDescription })
      setAnalysis(normalizeAnalysis(data))
      setHasResults(true)
    } catch (error) {
      const msg =
        error.message === 'Failed to fetch'
          ? 'Server is waking up (cold start) or unreachable. Please try again in a few seconds.'
          : error.message || 'Analysis failed. Please try again.'
      pushToast(msg)
    } finally {
      setLoading(false)
    }
  }, [resume, jobDescription, pushToast])

  const generateCoverLetter = useCallback(async () => {
    if (!resume.trim() || !jobDescription.trim()) {
      pushToast('Add your resume and the job description first.')
      return
    }
    setCoverLetterLoading(true)
    try {
      const data = await postJSON('/api/cover-letter', { resume, jobDescription })
      setCoverLetter(
        extractCoverLetter(data) || 'No cover letter was returned. Please try again.',
      )
    } catch (error) {
      pushToast(error.message || 'Could not generate the cover letter.')
    } finally {
      setCoverLetterLoading(false)
    }
  }, [resume, jobDescription, pushToast])

  const generateInterview = useCallback(async () => {
    if (!resume.trim() || !jobDescription.trim()) {
      pushToast('Add your resume and the job description first.')
      return
    }
    setInterviewLoading(true)
    try {
      const data = await postJSON('/api/interview-questions', {
        resume,
        jobDescription,
      })
      setInterview(normalizeInterview(data))
    } catch (error) {
      pushToast(error.message || 'Could not generate interview questions.')
    } finally {
      setInterviewLoading(false)
    }
  }, [resume, jobDescription, pushToast])

  /* ---------------- Lazy generation on tab switch ------------------ */

  useEffect(() => {
    if (!hasResults) return

    if (activeTab === 'coverLetter' && !generatedRef.current.coverLetter) {
      generatedRef.current.coverLetter = true
      generateCoverLetter()
    }

    if (activeTab === 'interview' && !generatedRef.current.interview) {
      generatedRef.current.interview = true
      generateInterview()
    }
  }, [activeTab, hasResults, generateCoverLetter, generateInterview])

  const handleRegenerateCoverLetter = useCallback(() => {
    generateCoverLetter()
  }, [generateCoverLetter])

  const handleRegenerateInterview = useCallback(() => {
    generateInterview()
  }, [generateInterview])

  const activeStep = useMemo(() => ANALYZE_STEPS[stepIndex], [stepIndex])

  /* ------------------------------ View ----------------------------- */

  return (
    <div className="relative min-h-screen w-full">
      <Background />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-5xl flex-col px-4 py-8 sm:px-6 sm:py-12">
        <Header />

        <main className="mt-8 flex-1 space-y-6">
          <InputPanel
            resume={resume}
            jobDescription={jobDescription}
            onResumeChange={setResume}
            onJobDescriptionChange={setJobDescription}
            onAnalyze={handleAnalyze}
            onLoadSample={handleLoadSample}
            onClear={handleClear}
            loading={loading}
          />

          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="analyzing"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35 }}
                className="glass glass-strong glass-highlight flex flex-col items-center gap-4 rounded-3xl px-6 py-14 text-center"
              >
                <motion.span
                  animate={{ rotate: 360 }}
                  transition={{ duration: 6, ease: 'linear', repeat: Infinity }}
                  className="glass-soft flex h-16 w-16 items-center justify-center rounded-2xl"
                >
                  <BrainCircuit className="h-8 w-8 text-brand" />
                </motion.span>
                <p className="text-lg font-semibold text-ink">
                  Analyzing with Gemini
                </p>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={activeStep}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.3 }}
                    className="text-sm text-ink-soft"
                  >
                    {activeStep}
                  </motion.p>
                </AnimatePresence>
                <Spinner className="h-5 w-5 text-brand" />
              </motion.div>
            ) : hasResults ? (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
              >
                <ResultsSection
                  activeTab={activeTab}
                  onTabChange={setActiveTab}
                  analysis={analysis}
                  coverLetter={coverLetter}
                  coverLetterLoading={coverLetterLoading}
                  onGenerateCoverLetter={handleRegenerateCoverLetter}
                  interview={interview}
                  interviewLoading={interviewLoading}
                  onGenerateInterview={handleRegenerateInterview}
                />
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="glass glass-soft flex items-center justify-center gap-3 rounded-3xl border-dashed px-6 py-10 text-center text-sm text-ink-soft"
              >
                <ScanSearch className="h-5 w-5 flex-shrink-0 text-brand" />
                Your analysis, cover letter and interview questions will appear
                here.
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <Footer />
      </div>

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  )
}

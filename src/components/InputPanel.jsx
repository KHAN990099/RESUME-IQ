import { motion } from 'framer-motion'
import { FileText, Briefcase, Wand2, Upload, Sparkles, Trash2 } from 'lucide-react'
import Spinner from './Spinner.jsx'
import ResumeUpload from './ResumeUpload.jsx'

/**
 * Glass card containing the two primary inputs (resume + job description),
 * helper actions ("Load Sample Data" / "Clear") and the primary
 * "Analyze with Gemini" action.
 */
export default function InputPanel({
  resume,
  jobDescription,
  onResumeChange,
  onJobDescriptionChange,
  onAnalyze,
  onLoadSample,
  onClear,
  loading = false,
}) {
  const canAnalyze = resume.trim().length > 0 && jobDescription.trim().length > 0
  const hasContent = resume.length > 0 || jobDescription.length > 0

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut', delay: 0.1 }}
      className="glass glass-strong glass-highlight rounded-3xl p-5 sm:p-7"
    >
      {/* Card header + helper actions */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <span className="glass-soft flex h-9 w-9 items-center justify-center rounded-xl">
            <Upload className="h-4 w-4 text-brand" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-ink sm:text-lg">
              Your Documents
            </h2>
            <p className="text-xs text-ink-soft">
              Paste your resume and the target job description.
            </p>
          </div>
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={onLoadSample}
            disabled={loading}
            className="btn-ghost w-full text-sm sm:w-auto"
          >
            <Sparkles className="h-4 w-4 text-brand" />
            Load Sample Data
          </button>

          <button
            type="button"
            onClick={onClear}
            disabled={loading || !hasContent}
            className="btn-ghost w-full text-sm font-semibold text-brand sm:w-auto"
          >
            <Trash2 className="h-4 w-4 text-brand" />
            Clear Text
          </button>
        </div>
      </div>

      {/* Inputs */}
      <div className="grid gap-4 md:grid-cols-2">
        <InputField
          icon={FileText}
          label="Resume"
          hint="Your experience, skills & projects"
          value={resume}
          onChange={onResumeChange}
          placeholder="Paste your resume text here..."
          disabled={loading}
        >
          <ResumeUpload onText={onResumeChange} disabled={loading} />
        </InputField>
        <InputField
          icon={Briefcase}
          label="Job Description"
          hint="The role you are targeting"
          value={jobDescription}
          onChange={onJobDescriptionChange}
          placeholder="Paste the job description here..."
          disabled={loading}
        />
      </div>

      {/* Primary action */}
      <div className="mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="order-2 text-center text-xs text-ink-soft sm:order-1 sm:text-left">
          {canAnalyze
            ? 'Both documents ready — run the analysis when you are.'
            : 'Fill in both fields to enable the analysis.'}
        </p>

        <button
          type="button"
          onClick={onAnalyze}
          disabled={loading || !canAnalyze}
          className="btn-primary order-1 w-full text-sm sm:order-2 sm:w-auto"
        >
          {loading ? (
            <Spinner label="Analyzing..." />
          ) : (
            <>
              <Wand2 className="h-4 w-4" />
              Analyze with Gemini
            </>
          )}
        </button>
      </div>
    </motion.section>
  )
}

function InputField({
  icon: Icon,
  label,
  hint,
  value,
  onChange,
  placeholder,
  disabled,
  children,
}) {
  return (
    <label className="group flex flex-col">
      <span className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink">
        <Icon className="h-4 w-4 text-brand" />
        {label}
        <span className="ml-auto text-[11px] font-normal text-ink-faint">
          {value.length.toLocaleString()} chars
        </span>
      </span>

      <div className="relative">
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          rows={9}
          className="glass-input w-full resize-y rounded-2xl p-4 text-sm leading-relaxed placeholder:text-ink-faint focus:outline-none disabled:opacity-70"
        />
      </div>

      {children}

      <span className="mt-1.5 text-[11px] text-ink-faint">{hint}</span>
    </label>
  )
}

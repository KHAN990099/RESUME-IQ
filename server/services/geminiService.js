import { GoogleGenerativeAI } from '@google/generative-ai'
import {
  buildAnalyzePrompt,
  buildCoverLetterPrompt,
  buildInterviewPrompt,
  COVER_LETTER_DISCLAIMER,
} from '../prompts/index.js'

/**
 * Lazily created singleton model instance. Creating it lazily means the
 * server can boot (and report a clear error) even before the API key exists.
 */
let modelInstance = null

function getModel() {
  const apiKey = process.env.GEMINI_API_KEY

  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    const error = new Error(
      'GEMINI_API_KEY is not configured. Add a valid key to your .env file.',
    )
    error.statusCode = 500
    throw error
  }

  if (!modelInstance) {
    // Read the model name here so env vars are resolved after dotenv loads.
    const modelName = process.env.GEMINI_MODEL || 'gemini-3.5-flash'
    const client = new GoogleGenerativeAI(apiKey)
    modelInstance = client.getGenerativeModel({ model: modelName })
  }

  return modelInstance
}

/**
 * Send a single prompt to Gemini and return the raw text response.
 */
async function runPrompt(prompt) {
  const result = await getModel().generateContent(prompt)
  const text = result?.response?.text?.()

  if (!text || !text.trim()) {
    const error = new Error('Gemini returned an empty response. Please try again.')
    error.statusCode = 502
    throw error
  }

  return text
}

/* ------------------------------------------------------------------ */
/* Response cleaning & normalising                                     */
/* ------------------------------------------------------------------ */

/**
 * Strip markdown code fences from a raw model response.
 * Handles ```json ... ```, plain ``` ... ``` and stray fences.
 */
export function stripCodeFences(raw = '') {
  const text = String(raw).trim()

  // Prefer the content of a fenced block when one is present.
  const fenced = text.match(/```(?:[a-z]*)\s*([\s\S]*?)\s*```/i)
  if (fenced?.[1]) return fenced[1].trim()

  return text.replace(/^```[a-z]*\s*/i, '').replace(/```$/, '').trim()
}

/**
 * Clean a raw Gemini response down to a bare JSON string.
 * Removes ```json fences and any prose the model added around the payload.
 */
export function cleanJsonResponse(raw = '') {
  let text = stripCodeFences(raw)

  // Slice out the outermost JSON object/array if the model added commentary.
  const firstBrace = text.search(/[{[]/)
  const lastBrace = Math.max(text.lastIndexOf('}'), text.lastIndexOf(']'))
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    text = text.slice(firstBrace, lastBrace + 1)
  }

  return text.trim()
}

/**
 * Clean + parse a JSON response, raising a 502 when the model misbehaves.
 */
function parseJsonResponse(raw) {
  const cleaned = cleanJsonResponse(raw)

  try {
    return JSON.parse(cleaned)
  } catch {
    const error = new Error(
      'Failed to parse the AI response as JSON. Please try again.',
    )
    error.statusCode = 502
    throw error
  }
}

/** Coerce an unknown value into a clean array of non-empty strings. */
const toStringArray = (value) =>
  Array.isArray(value)
    ? value.map((entry) => String(entry).trim()).filter(Boolean)
    : []

/** Map any priority value onto "High" | "Medium" | "Low". */
const normalizePriority = (value) => {
  const priority = String(value || '').toLowerCase()
  if (priority.startsWith('h')) return 'High'
  if (priority.startsWith('l')) return 'Low'
  return 'Medium'
}

/**
 * Guarantee the exact analysis contract regardless of what Gemini returned.
 */
function normalizeAnalysis(data = {}) {
  const rawScore = Number(data.match_score ?? data.matchScore ?? 0)
  const score = Number.isFinite(rawScore) ? Math.round(rawScore) : 0

  const rawSkills = data.missing_skills ?? data.missingSkills
  const missingSkills = Array.isArray(rawSkills)
    ? rawSkills
        .map((item) => {
          if (typeof item === 'string') {
            return { skill: item.trim(), priority: 'Medium', learning_resource: '' }
          }
          return {
            skill: String(item?.skill ?? item?.name ?? '').trim(),
            priority: normalizePriority(item?.priority),
            learning_resource: String(
              item?.learning_resource ??
                item?.learningResource ??
                item?.resource ??
                '',
            ).trim(),
          }
        })
        .filter((item) => item.skill)
    : []

  return {
    match_score: Math.max(0, Math.min(100, score)),
    strengths: toStringArray(data.strengths),
    missing_skills: missingSkills,
    improvement_suggestions: toStringArray(
      data.improvement_suggestions ?? data.improvements,
    ),
    project_ideas: toStringArray(data.project_ideas ?? data.projectIdeas),
  }
}

/** Guarantee the interview-questions contract. */
function normalizeInterview(data = {}) {
  return {
    technical: toStringArray(data.technical),
    behavioral: toStringArray(data.behavioral),
    gap_probing: toStringArray(data.gap_probing ?? data.gapProbing ?? data.gap),
  }
}

/** Ensure the cover letter is plain text and closes with the disclaimer. */
function normalizeCoverLetter(raw) {
  let letter = stripCodeFences(raw)

  if (!letter) {
    const error = new Error('Gemini returned an empty cover letter. Please try again.')
    error.statusCode = 502
    throw error
  }

  if (!letter.includes(COVER_LETTER_DISCLAIMER)) {
    letter = `${letter}\n\n${COVER_LETTER_DISCLAIMER}`
  }

  return letter
}

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */

/**
 * Analyse a resume against a job description.
 * @returns {Promise<{match_score:number,strengths:string[],missing_skills:Array,improvement_suggestions:string[],project_ideas:string[]}>}
 */
export async function analyzeResume({ resume, jobDescription }) {
  const raw = await runPrompt(buildAnalyzePrompt({ resume, jobDescription }))
  return normalizeAnalysis(parseJsonResponse(raw))
}

/**
 * Generate a 180-220 word cover letter.
 * @returns {Promise<string>}
 */
export async function generateCoverLetter({ resume, jobDescription }) {
  const raw = await runPrompt(buildCoverLetterPrompt({ resume, jobDescription }))
  return normalizeCoverLetter(raw)
}

/**
 * Generate technical, behavioural and gap-probing interview questions.
 * @returns {Promise<{technical:string[],behavioral:string[],gap_probing:string[]}>}
 */
export async function generateInterviewQuestions({ resume, jobDescription }) {
  const raw = await runPrompt(buildInterviewPrompt({ resume, jobDescription }))
  return normalizeInterview(parseJsonResponse(raw))
}

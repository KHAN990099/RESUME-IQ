/**
 * Prompt templates for every Gemini call made by ResumeIQ.
 *
 * Keeping the prompts in one module makes them easy to review and tune
 * without touching the service or route layers.
 */

/**
 * Disclaimer that must close every generated cover letter.
 * Exported so the service can enforce it even if the model omits it.
 */
export const COVER_LETTER_DISCLAIMER =
  'This is an AI-generated draft. Please personalize before sending.'

/**
 * Shared instruction block that forces the model to answer with raw JSON only.
 */
const JSON_ONLY_INSTRUCTION = `Respond with a single valid JSON object and nothing else.
Do NOT wrap the JSON in markdown code fences, do NOT add explanations or commentary
before or after it.`

/**
 * Prompt for POST /api/analyze.
 * @param {{ resume: string, jobDescription: string }} params
 */
export function buildAnalyzePrompt({ resume, jobDescription }) {
  return `You are a senior technical recruiter and career coach with 10+ years of
experience hiring software engineers.

Your task: analyse how well the RESUME matches the JOB DESCRIPTION.

${JSON_ONLY_INSTRUCTION}

The JSON object must have EXACTLY this shape:

{
  "match_score": <integer between 0 and 100>,
  "strengths": [<string>, ...],
  "missing_skills": [
    {
      "skill": "<name of the missing skill>",
      "priority": "High" | "Medium" | "Low",
      "learning_resource": "<resource name and its type>"
    }
  ],
  "improvement_suggestions": [<string>, ...],
  "project_ideas": [<string>, ...]
}

Rules you MUST follow:
- "match_score" is a whole number from 0 to 100 describing the overall fit.
- Provide 4 to 6 "strengths", each a short, specific sentence.
- Provide 3 to 6 entries in "missing_skills".
- "priority" must be exactly one of "High", "Medium" or "Low".
- "learning_resource" must name a real, well-known resource AND its type,
  for example: "MDN Web Docs - official documentation",
  "Eloquent JavaScript - book", "freeCodeCamp - online course".
  NEVER invent or include URLs, links or domains.
- Provide 3 to 5 "improvement_suggestions" and 3 to 5 "project_ideas".
- Base every statement strictly on the text provided. Do not invent experience.

RESUME:
"""
${resume}
"""

JOB DESCRIPTION:
"""
${jobDescription}
"""`
}

/**
 * Prompt for POST /api/cover-letter.
 * @param {{ resume: string, jobDescription: string }} params
 */
export function buildCoverLetterPrompt({ resume, jobDescription }) {
  return `You are an expert career writer. Write a compelling, professional cover
letter for the candidate described in the RESUME, tailored to the JOB DESCRIPTION.

Requirements:
- Between 180 and 220 words.
- Address it generically (e.g. "Dear Hiring Manager,") since the company name
  may not be provided.
- Open with a strong hook, highlight 2-3 relevant achievements from the resume,
  and connect them directly to what the job description asks for.
- Confident, warm and specific. Avoid clichés and generic filler.
- Use plain text only: no markdown, no headings, no bullet points, no code fences.
- The final line of the letter MUST be exactly this sentence:
  "${COVER_LETTER_DISCLAIMER}"

RESUME:
"""
${resume}
"""

JOB DESCRIPTION:
"""
${jobDescription}
"""`
}

/**
 * Prompt for POST /api/interview-questions.
 * @param {{ resume: string, jobDescription: string }} params
 */
export function buildInterviewPrompt({ resume, jobDescription }) {
  return `You are a hiring manager preparing an interview loop for the role in the
JOB DESCRIPTION, based on the candidate's RESUME.

${JSON_ONLY_INSTRUCTION}

The JSON object must have EXACTLY this shape:

{
  "technical": [<string>, ...],
  "behavioral": [<string>, ...],
  "gap_probing": [<string>, ...]
}

Rules you MUST follow:
- "technical": 5 to 7 questions probing the hands-on technical skills required
  by the job description.
- "behavioral": 4 to 6 situational / behavioural questions suited to the
  candidate's apparent seniority.
- "gap_probing": 3 to 5 questions targeting the gaps between the resume and the
  job description (missing skills, unexplained transitions, thin experience).
- Every entry must be a complete, ready-to-ask question string.

RESUME:
"""
${resume}
"""

JOB DESCRIPTION:
"""
${jobDescription}
"""`
}

/**
 * Input validation helpers for the ResumeIQ API.
 */

/** Minimum number of characters accepted for either document. */
export const MIN_DOCUMENT_LENGTH = 50

/**
 * Error type that carries an HTTP status so the central error handler can
 * respond with a 400 instead of a 500.
 */
export class ValidationError extends Error {
  constructor(message) {
    super(message)
    this.name = 'ValidationError'
    this.statusCode = 400
  }
}

/**
 * Validate the request body for every AI endpoint and normalise it into
 * `{ resume, jobDescription }`.
 *
 * Accepts both `job_description` and `jobDescription` so the API works with
 * the documented contract and with the React client's camelCase payload.
 *
 * @param {Record<string, unknown>} body
 * @returns {{ resume: string, jobDescription: string }}
 * @throws {ValidationError}
 */
export function validateDocuments(body = {}) {
  const resume = typeof body.resume === 'string' ? body.resume.trim() : ''

  const rawJobDescription = body.job_description ?? body.jobDescription ?? ''
  const jobDescription =
    typeof rawJobDescription === 'string' ? rawJobDescription.trim() : ''

  if (!resume) {
    throw new ValidationError('The "resume" field is required.')
  }
  if (!jobDescription) {
    throw new ValidationError('The "job_description" field is required.')
  }

  if (resume.length < MIN_DOCUMENT_LENGTH) {
    throw new ValidationError(
      `The "resume" field must be at least ${MIN_DOCUMENT_LENGTH} characters long.`,
    )
  }
  if (jobDescription.length < MIN_DOCUMENT_LENGTH) {
    throw new ValidationError(
      `The "job_description" field must be at least ${MIN_DOCUMENT_LENGTH} characters long.`,
    )
  }

  return { resume, jobDescription }
}

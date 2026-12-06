import { Router } from 'express'
import { analyzeResume } from '../services/geminiService.js'
import { validateDocuments } from '../utils/validate.js'

const router = Router()

/**
 * POST /api/analyze
 * Body: { resume: string, job_description: string }
 * Returns the structured match analysis produced by Gemini.
 */
router.post('/', async (req, res, next) => {
  try {
    const { resume, jobDescription } = validateDocuments(req.body)
    const analysis = await analyzeResume({ resume, jobDescription })
    res.status(200).json(analysis)
  } catch (error) {
    // ValidationError -> 400, Gemini/parse failures -> 500/502 (central handler).
    next(error)
  }
})

export default router

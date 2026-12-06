import { Router } from 'express'
import { generateCoverLetter } from '../services/geminiService.js'
import { validateDocuments } from '../utils/validate.js'

const router = Router()

/**
 * POST /api/cover-letter
 * Body: { resume: string, job_description: string }
 * Returns: { cover_letter: string }
 */
router.post('/', async (req, res, next) => {
  try {
    const { resume, jobDescription } = validateDocuments(req.body)
    const coverLetter = await generateCoverLetter({ resume, jobDescription })
    res.status(200).json({ cover_letter: coverLetter })
  } catch (error) {
    next(error)
  }
})

export default router

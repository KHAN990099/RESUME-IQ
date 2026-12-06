import { Router } from 'express'
import { generateInterviewQuestions } from '../services/geminiService.js'
import { validateDocuments } from '../utils/validate.js'

const router = Router()

/**
 * POST /api/interview-questions
 * Body: { resume: string, job_description: string }
 * Returns: { technical: string[], behavioral: string[], gap_probing: string[] }
 */
router.post('/', async (req, res, next) => {
  try {
    const { resume, jobDescription } = validateDocuments(req.body)
    const questions = await generateInterviewQuestions({
      resume,
      jobDescription,
    })
    res.status(200).json(questions)
  } catch (error) {
    next(error)
  }
})

export default router

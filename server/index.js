import 'dotenv/config'

import express from 'express'
import cors from 'cors'

import analyzeRouter from './routes/analyze.js'
import coverLetterRouter from './routes/coverLetter.js'
import interviewRouter from './routes/interview.js'

const app = express()
const PORT = process.env.PORT || 5000

/* ------------------------------------------------------------------ */
/* Middleware                                                          */
/* ------------------------------------------------------------------ */

// CORS: allow the configured frontend origin(s). When CLIENT_ORIGIN is not
// set we reflect the request origin, which keeps local dev friction-free.
const allowedOrigins = process.env.CLIENT_ORIGIN
  ? process.env.CLIENT_ORIGIN.split(',').map((origin) => origin.trim())
  : true

app.use(
  cors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'OPTIONS'],
    credentials: true,
  }),
)

// Resumes and job descriptions can be long, so lift the default 100kb limit.
app.use(express.json({ limit: '2mb' }))

/* ------------------------------------------------------------------ */
/* Routes                                                              */
/* ------------------------------------------------------------------ */

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'ResumeIQ API',
    model: process.env.GEMINI_MODEL || 'gemini-3.5-flash',
    timestamp: new Date().toISOString(),
  })
})

app.use('/api/analyze', analyzeRouter)
app.use('/api/cover-letter', coverLetterRouter)
app.use('/api/interview-questions', interviewRouter)

/* ------------------------------------------------------------------ */
/* Error handling                                                      */
/* ------------------------------------------------------------------ */

// Unknown route -> 404
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` })
})

// Central error handler: maps ValidationError -> 400, body-parser -> 400,
// Gemini failures -> 500/502 and anything unexpected -> 500.
// eslint-disable-next-line no-unused-vars
app.use((error, req, res, _next) => {
  const statusCode = error.statusCode || error.status || 500

  console.error(
    `[ResumeIQ API] ${req.method} ${req.originalUrl} -> ${statusCode}: ${error.message}`,
  )

  res.status(statusCode).json({
    error: error.message || 'Something went wrong on the server.',
  })
})

/* ------------------------------------------------------------------ */
/* Start                                                               */
/* ------------------------------------------------------------------ */

app.listen(PORT, () => {
  console.log(`ResumeIQ API listening on http://localhost:${PORT}`)
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
    console.warn(
      'Warning: GEMINI_API_KEY is not set. AI endpoints will return a 500 until it is configured.',
    )
  }
})

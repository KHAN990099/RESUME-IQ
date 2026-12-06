import 'dotenv/config'

import express from 'express'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'

import analyzeRouter from './routes/analyze.js'
import coverLetterRouter from './routes/coverLetter.js'
import interviewRouter from './routes/interview.js'

const app = express()
const PORT = process.env.PORT || 5000
const __dirname = path.dirname(fileURLToPath(import.meta.url))

/* ------------------------------------------------------------------ */
/* Middleware                                                          */
/* ------------------------------------------------------------------ */

// CORS: open for hackathon demo (any origin). CLIENT_ORIGIN is ignored.
app.use(
  cors({
    origin: true, // reflect request origin (allows all)
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
    optionsSuccessStatus: 204,
  }),
)

// Explicitly handle OPTIONS preflight so the browser always gets CORS headers.
app.options('*', (_req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  res.status(204).end()
})

// Belt-and-suspenders: ensure CORS headers are present on every response.
app.use((_req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*')
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  next()
})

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
/* Static frontend (production)                                        */
/* ------------------------------------------------------------------ */

// In production, serve the built React app from /dist.
const distDir = path.resolve(__dirname, '..', 'dist')
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir))
  // SPA fallback: any non-API, non-file route returns index.html
  app.get(/^\/(?!api).*/, (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'))
  })
}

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

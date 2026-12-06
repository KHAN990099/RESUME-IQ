import * as pdfjsLib from 'pdfjs-dist'
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

// Point pdf.js to its bundled worker (loaded as a URL by Vite).
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker

/**
 * Extracts plain text from a PDF File object.
 * @param {File} file - The PDF file uploaded by the user.
 * @returns {Promise<string>} The concatenated text of all pages.
 */
export async function extractTextFromPdf(file) {
  if (!file) throw new Error('No file provided.')

  const arrayBuffer = await file.arrayBuffer()
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise

  const pageTexts = []
  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum)
    const textContent = await page.getTextContent()
    // Join the text items with spaces so words don't merge together.
    const pageText = textContent.items.map((item) => item.str).join(' ')
    pageTexts.push(pageText)
  }

  // Collapse excessive whitespace that PDFs often produce.
  return pageTexts
    .join('\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/**
 * Reads a plain-text (.txt/.md) file into a string.
 * @param {File} file - The text file uploaded by the user.
 * @returns {Promise<string>}
 */
export function readTextFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || '').trim())
    reader.onerror = () => reject(new Error('Failed to read the file.'))
    reader.readAsText(file)
  })
}

/**
 * Routes a file to the right extractor based on its type.
 * @param {File} file
 * @returns {Promise<string>}
 */
export async function extractText(file) {
  if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
    return extractTextFromPdf(file)
  }
  // Plain text / markdown fallback.
  return readTextFile(file)
}

const canvasLibrary = require('@napi-rs/canvas')

const MAX_PDF_PAGES = 20
const MAX_RENDER_DIMENSION = 1600
const MAX_PAGE_TEXT_CHARS = 16000

for (const name of ['DOMMatrix', 'ImageData', 'Path2D']) {
  if (!global[name] && canvasLibrary[name]) global[name] = canvasLibrary[name]
}

let pdfjsModule

async function loadPdfJs() {
  if (!pdfjsModule) {
    pdfjsModule = import('pdfjs-dist/legacy/build/pdf.mjs')
  }
  return pdfjsModule
}

function createPdfError(message, status) {
  const error = new Error(message)
  error.status = status
  error.expose = true
  return error
}

async function renderPdfPages(buffer) {
  const pdfjs = await loadPdfJs()
  let document
  let loadingTask

  try {
    loadingTask = pdfjs.getDocument({
      data: new Uint8Array(buffer),
      isEvalSupported: false,
      useSystemFonts: true,
      verbosity: 0,
    })
    document = await loadingTask.promise

    if (document.numPages > MAX_PDF_PAGES) {
      throw createPdfError(`This PDF has ${document.numPages} pages. The maximum supported is ${MAX_PDF_PAGES}.`, 413)
    }
    if (document.numPages === 0) {
      throw createPdfError('This PDF does not contain any pages.', 400)
    }

    const pages = []
    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
      const page = await document.getPage(pageNumber)
      try {
        const textContent = await page.getTextContent()
        const extractedText = textContent.items
          .filter((item) => typeof item.str === 'string')
          .map((item) => item.str)
          .join(' ')
          .trim()

        const originalViewport = page.getViewport({ scale: 1 })
        const scale = Math.min(1.6, MAX_RENDER_DIMENSION / Math.max(originalViewport.width, originalViewport.height))
        const viewport = page.getViewport({ scale })
        const canvas = canvasLibrary.createCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height))
        const canvasContext = canvas.getContext('2d')
        await page.render({ canvasContext, viewport }).promise

        pages.push({
          pageNumber,
          text: extractedText.slice(0, MAX_PAGE_TEXT_CHARS),
          image: canvas.toBuffer('image/jpeg', 85),
        })
      } finally {
        page.cleanup()
      }
    }
    return pages
  } catch (error) {
    if (error.expose) throw error
    console.error('PDF conversion failed:', error.message)
    throw createPdfError('This PDF could not be read. Try a different PDF export or upload the pages as images.', 400)
  } finally {
    if (loadingTask) await loadingTask.destroy()
  }
}

module.exports = { MAX_PDF_PAGES, renderPdfPages }

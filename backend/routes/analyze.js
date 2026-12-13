const express = require('express')
const multer = require('multer')
const { analyzeMedicalDocument, chatAboutDocument } = require('../services/groqService')

const router = express.Router()
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 14 * 1024 * 1024,
    files: 1,
  },
  fileFilter(_request, file, callback) {
    const supportedTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
    if (!supportedTypes.includes(file.mimetype)) {
      const error = new Error('Upload a JPG, PNG, WebP, or PDF file.')
      error.status = 415
      return callback(error)
    }
    return callback(null, true)
  },
})

function detectFileType(buffer) {
  if (buffer.subarray(0, 5).toString('ascii') === '%PDF-') return 'application/pdf'
  if (buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'image/jpeg'
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png'
  if (buffer.subarray(0, 4).toString('ascii') === 'RIFF' && buffer.subarray(8, 12).toString('ascii') === 'WEBP') return 'image/webp'
  return null
}

router.post('/analyze', upload.single('file'), async (request, response, next) => {
  try {
    if (!request.file) {
      return response.status(400).json({ success: false, error: 'Select a medical document to analyze.' })
    }

    const detectedType = detectFileType(request.file.buffer)
    if (!detectedType || detectedType !== request.file.mimetype) {
      return response.status(415).json({ success: false, error: 'The file content does not match a supported JPG, PNG, WebP, or PDF document.' })
    }

    const analysis = await analyzeMedicalDocument({
      buffer: request.file.buffer,
      mimeType: detectedType,
    })

    return response.json({ success: true, analysis })
  } catch (error) {
    return next(error)
  }
})

router.post('/chat', async (request, response, next) => {
  try {
    const { analysis, messages, mode } = request.body || {}
    if (!analysis || typeof analysis !== 'object' || Array.isArray(analysis)) {
      return response.status(400).json({ success: false, error: 'Document analysis is required to start a chat.' })
    }
    if (Buffer.byteLength(JSON.stringify(analysis), 'utf8') > 40 * 1024) {
      return response.status(413).json({ success: false, error: 'This document analysis is too large to include in a chat.' })
    }
    if (mode !== 'patient' && mode !== 'clinical') {
      return response.status(400).json({ success: false, error: 'Choose a valid chat view.' })
    }
    if (!Array.isArray(messages) || messages.length < 1 || messages.length > 8) {
      return response.status(400).json({ success: false, error: 'Chat history must contain between 1 and 8 messages.' })
    }
    const validMessages = messages.every((message) =>
      message
      && (message.role === 'user' || message.role === 'assistant')
      && typeof message.content === 'string'
      && message.content.trim().length > 0
      && message.content.length <= (message.role === 'user' ? 2000 : 3000))
    if (!validMessages || messages[messages.length - 1].role !== 'user') {
      return response.status(400).json({ success: false, error: 'Send a valid question to continue the chat.' })
    }
    if (messages.reduce((total, message) => total + message.content.length, 0) > 16000) {
      return response.status(413).json({ success: false, error: 'This chat is too long. Start a new document analysis to continue.' })
    }

    const answer = await chatAboutDocument({ analysis, messages, mode })
    return response.json({ success: true, answer })
  } catch (error) {
    return next(error)
  }
})

module.exports = router

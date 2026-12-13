require('dotenv').config()

const cors = require('cors')
const express = require('express')
const analyzeRouter = require('./routes/analyze')

const app = express()
const port = Number(process.env.PORT) || 3001
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

app.disable('x-powered-by')
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true)
    return callback(new Error('Origin is not allowed by CORS'))
  },
}))
app.use(express.json({ limit: '64kb' }))

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' })
})

app.use('/api', analyzeRouter)

app.use((error, _request, response, _next) => {
  if (error.name === 'MulterError') {
    const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400
    const message = error.code === 'LIMIT_FILE_SIZE'
      ? 'This file is larger than the 14 MB limit.'
      : 'The uploaded file could not be accepted.'
    return response.status(status).json({ success: false, error: message })
  }

  if (error.message === 'Origin is not allowed by CORS') {
    return response.status(403).json({ success: false, error: 'This origin is not allowed to use the API.' })
  }

  console.error('Request failed:', error.message)
  return response.status(error.status || 500).json({
    success: false,
    error: (error.status && error.status < 500) || error.expose
      ? error.message
      : 'The document could not be analyzed right now. Please try again later.',
  })
})

app.listen(port, () => {
  console.log(`MediLens AI API listening on port ${port}`)
})

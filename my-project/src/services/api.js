import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001',
  timeout: 120000,
})

export async function analyzeDocument(file) {
  const body = new FormData()
  body.append('file', file)
  try {
    const { data } = await api.post('/api/analyze', body)
    if (!data?.success || !data?.analysis) {
      throw new Error('The analysis service returned an unexpected response. Please try again.')
    }
    return data.analysis
  } catch (error) {
    if (error.response?.data?.error) throw new Error(error.response.data.error)
    if (error.code === 'ECONNABORTED') throw new Error('This document is taking longer than expected. Please retry with a clearer or smaller file.')
    if (!error.response) throw new Error('Unable to reach the analysis service. Check that the backend is running and try again.')
    throw new Error('We could not analyze this file. Please try again.')
  }
}

export async function chatAboutDocument(analysis, messages, mode) {
  try {
    const { data } = await api.post('/api/chat', { analysis, messages, mode })
    if (!data?.success || typeof data?.answer !== 'string') {
      throw new Error('The chat service returned an unexpected response. Please try again.')
    }
    return data.answer
  } catch (error) {
    if (error.response?.data?.error) throw new Error(error.response.data.error)
    if (error.code === 'ECONNABORTED') throw new Error('The reply is taking longer than expected. Please try again.')
    if (!error.response) throw new Error('Unable to reach the chat service. Check that the backend is running and try again.')
    throw new Error('The chat service could not answer right now. Please try again.')
  }
}

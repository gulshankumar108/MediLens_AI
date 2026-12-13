import { useEffect, useRef, useState } from 'react'
import { ArrowUp, LoaderCircle, MessageCircle, Sparkles, UserRound } from 'lucide-react'
import { chatAboutDocument } from '../services/api.js'

const suggestions = [
  'Can you explain the main findings?',
  'What should I ask my doctor?',
  'Explain an unclear medicine instruction.',
]

function createOpeningMessage(analysis, mode) {
  const documentType = analysis.documentType?.replaceAll('_', ' ') || 'medical document'
  const summary = mode === 'clinical' ? analysis.summary?.clinical : analysis.summary?.patient
  const details = []

  if (analysis.labResults?.length) {
    details.push(`${analysis.labResults.length} lab result${analysis.labResults.length === 1 ? '' : 's'}`)
  }
  if (analysis.medicines?.length) {
    details.push(`${analysis.medicines.length} medicine${analysis.medicines.length === 1 ? '' : 's'}`)
  }

  const extractedDetails = details.length ? ` I also found ${details.join(' and ')}.` : ''
  const overview = summary || 'I could not confidently extract a full summary from this document.'
  return `I’ve reviewed your ${documentType}. Here’s a quick overview: ${overview}${extractedDetails}\n\nYou can ask me about any result, medicine, or detail you want clarified.`
}

function DocumentChat({ analysis, mode }) {
  const [messages, setMessages] = useState(() => [
    { role: 'assistant', content: createOpeningMessage(analysis, mode) },
  ])
  const [draft, setDraft] = useState('')
  const [pendingQuestion, setPendingQuestion] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const endOfMessagesRef = useRef(null)
  const isOpeningMessageOnly = messages.length === 1 && messages[0].role === 'assistant'
  const visibleMessages = isOpeningMessageOnly
    ? [{ role: 'assistant', content: createOpeningMessage(analysis, mode) }]
    : messages

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, loading, mode])

  const sendMessage = async (event) => {
    event?.preventDefault()
    const question = draft.trim()
    if (!question || loading) return

    const conversationMessages = isOpeningMessageOnly ? visibleMessages : messages
    const nextMessages = [...conversationMessages, { role: 'user', content: question }]
    const history = nextMessages.slice(-8)
    while (history.length > 1 && history.reduce((total, message) => total + message.content.length, 0) > 16000) {
      history.shift()
    }
    setPendingQuestion(question)
    setError('')
    setLoading(true)
    try {
      const answer = await chatAboutDocument(analysis, history, mode)
      setMessages([...nextMessages, { role: 'assistant', content: answer }])
      setDraft('')
    } catch (chatError) {
      setError(chatError.message || 'The chat service could not answer right now. Please try again.')
    } finally {
      setPendingQuestion('')
      setLoading(false)
    }
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      sendMessage()
    }
  }

  return (
    <section className="document-chat" aria-labelledby="document-chat-title">
      <div className="chat-heading">
        <span className="chat-heading-icon"><MessageCircle size={18} /></span>
        <div>
          <span className="step-label">DOCUMENT Q&amp;A</span>
          <h3 id="document-chat-title">Chat with this document</h3>
          <p>Ask in English or Hinglish—replies will match your language.</p>
        </div>
        <span className="chat-context-badge"><Sparkles size={12} /> {mode === 'clinical' ? 'Clinical view' : 'Patient view'}</span>
      </div>

      <div className="chat-messages" aria-live="polite">
        {isOpeningMessageOnly && !loading && (
          <div className="chat-first-questions">
            <span>TRY ASKING</span>
            <div className="chat-suggestions">
              {suggestions.map((suggestion) => (
                <button key={suggestion} type="button" onClick={() => setDraft(suggestion)}>{suggestion}</button>
              ))}
            </div>
          </div>
        )}

        {visibleMessages.map((message, index) => (
          <div className={`chat-message ${message.role === 'user' ? 'chat-message-user' : 'chat-message-assistant'}`} key={`${message.role}-${index}`}>
            <span className="chat-avatar">{message.role === 'user' ? <UserRound size={14} /> : <Sparkles size={14} />}</span>
            <p>{message.content}</p>
          </div>
        ))}

        {loading && (
          <div className="chat-pending">
            <div className="chat-message chat-message-user"><span className="chat-avatar"><UserRound size={14} /></span><p>{pendingQuestion}</p></div>
            <div className="chat-thinking"><LoaderCircle size={14} /> Thinking about your document…</div>
          </div>
        )}
        <div ref={endOfMessagesRef} />
      </div>

      {error && <div className="chat-error" role="alert">{error}</div>}
      <form className="chat-compose" onSubmit={sendMessage}>
        <textarea
          aria-label="Ask a question about this document"
          placeholder="Ask a question about this document…"
          rows={2}
          maxLength={2000}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
        />
        <button className="chat-send" type="submit" disabled={!draft.trim() || loading} aria-label="Send question">
          {loading ? <LoaderCircle size={17} className="chat-spinner" /> : <ArrowUp size={18} />}
        </button>
        <span className="chat-key-hint">Enter to send · Shift + Enter for a new line</span>
      </form>
      <p className="chat-privacy">Your question, recent messages, and extracted analysis are sent to Groq for replies; MediLens AI does not save them.</p>
    </section>
  )
}

export default DocumentChat

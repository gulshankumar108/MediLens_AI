import { useState } from 'react'
import { ArrowRight, CheckCircle2, FileText, RotateCcw, ShieldCheck, Sparkles } from 'lucide-react'
import Navbar from './components/Navbar.jsx'
import UploadZone from './components/UploadZone.jsx'
import ViewModeToggle from './components/ViewModeToggle.jsx'
import SummaryCard from './components/SummaryCard.jsx'
import ReportTable from './components/ReportTable.jsx'
import MedicineCard from './components/MedicineCard.jsx'
import RecommendationsCard from './components/RecommendationsCard.jsx'
import LoadingState from './components/LoadingState.jsx'
import DisclaimerBanner from './components/DisclaimerBanner.jsx'
import DocumentChat from './components/DocumentChat.jsx'
import { analyzeDocument } from './services/api.js'
import './App.css'

function App() {
  const [file, setFile] = useState(null)
  const [result, setResult] = useState(null)
  const [mode, setMode] = useState('patient')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleAnalyze = async () => {
    if (!file || loading) return
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const analysis = await analyzeDocument(file)
      setResult(analysis)
    } catch (requestError) {
      setError(requestError.message || 'We could not analyze this file. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    setFile(null)
    setResult(null)
    setError('')
    setMode('patient')
  }

  const isLabReport = result?.documentType === 'lab_report'
  const isMedicineDocument = result?.documentType === 'medicine'
  const hasFindings = (result?.labResults?.length || 0) > 0
  const hasMedicines = (result?.medicines?.length || 0) > 0

  return (
    <div className="app-shell">
      <Navbar />
      <main>
        <section className="hero content-width">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> YOUR HEALTH, IN FOCUS</div>
            <h1>Medical paperwork,<br /><span>made understandable.</span></h1>
            <p className="hero-description">
              Turn lab reports, prescriptions, and medicine labels into clear, helpful information — in seconds.
            </p>
            <div className="hero-trust">
              <span><ShieldCheck size={16} /> Private by design</span>
              <span><Sparkles size={16} /> AI-powered insights</span>
            </div>
          </div>
          <div className="hero-note">
            <div className="hero-note-icon"><FileText size={20} /></div>
            <div>
              <strong>One document. Two perspectives.</strong>
              <p>Get a simple explanation, then switch to clinical detail whenever you need it.</p>
            </div>
            <div className="hero-note-modes"><span>Patient</span><span>Clinical</span></div>
          </div>
        </section>

        <section className="workspace content-width" id="analyze">
          {!result && !loading && (
            <div className="upload-layout">
              <div className="upload-main">
                <div className="section-heading">
                  <div>
                    <span className="step-label">GET STARTED · 01</span>
                    <h2>Upload a medical document</h2>
                    <p>We’ll identify the document type automatically.</p>
                  </div>
                  <span className="secure-label"><ShieldCheck size={15} /> Secure upload</span>
                </div>
                <UploadZone file={file} onFileChange={(nextFile) => { setFile(nextFile); setError('') }} />
                {error && <div className="error-message" role="alert">{error}</div>}
                <div className="upload-footer">
                  <span className="file-hint">JPG, PNG, WebP or PDF <span>·</span> Up to 14 MB</span>
                  <button className="button button-primary analyze-button" type="button" disabled={!file || loading} onClick={handleAnalyze}>
                    Analyze document <ArrowRight size={17} />
                  </button>
                </div>
                <div className="privacy-note"><CheckCircle2 size={14} /> Sent to Groq for analysis; not stored by MediLens AI.</div>
              </div>
              <aside className="supported-card">
                <span className="step-label">WHAT WE CAN READ</span>
                <h3>Bring your health documents together.</h3>
                <div className="supported-list">
                  <div className="supported-item"><span className="supported-icon report-icon"><FileText size={17} /></span><span><strong>Lab reports</strong><small>Blood tests, pathology, scans</small></span><CheckCircle2 size={16} /></div>
                  <div className="supported-item"><span className="supported-icon prescription-icon"><FileText size={17} /></span><span><strong>Prescriptions</strong><small>Handwritten or digital</small></span><CheckCircle2 size={16} /></div>
                  <div className="supported-item"><span className="supported-icon medicine-icon"><Sparkles size={17} /></span><span><strong>Medicine details</strong><small>Packaging, strips, leaflets</small></span><CheckCircle2 size={16} /></div>
                </div>
                <div className="supported-foot"><ShieldCheck size={15} /> MediLens AI does not keep upload history.</div>
              </aside>
            </div>
          )}

          {loading && <LoadingState fileName={file?.name} />}

          {result && (
            <div className="results">
              <div className="results-topline">
                <div className="result-title">
                  <span className="step-label">ANALYSIS COMPLETE</span>
                  <h2>Your document, decoded.</h2>
                  <p><FileText size={15} /> {file?.name} <span className="result-divider">·</span> {result.documentTitle || 'Medical document'}</p>
                </div>
                <button className="button button-quiet" onClick={reset} type="button"><RotateCcw size={15} /> Analyze another</button>
              </div>
              <div className="result-toolbar">
                <div><span className="view-label">YOUR VIEW</span><ViewModeToggle mode={mode} onChange={setMode} /></div>
                <span className="document-type"><span className="status-dot" />{result.documentType?.replace('_', ' ') || 'document'}</span>
              </div>

              <SummaryCard result={result} mode={mode} />

              {hasFindings && (
                <ReportTable results={result.labResults} mode={mode} />
              )}
              {hasMedicines && (
                <section className="result-section">
                  <div className="result-section-heading">
                    <div><span className="step-label">{isMedicineDocument ? 'MEDICINE DETAILS' : 'PRESCRIPTION'}</span><h3>{isMedicineDocument ? 'About this medicine' : 'Medicines mentioned'}</h3></div>
                    <span className="section-count">{result.medicines.length} {result.medicines.length === 1 ? 'item' : 'items'}</span>
                  </div>
                  <div className="medicine-grid">{result.medicines.map((medicine, index) => <MedicineCard key={`${medicine.name}-${index}`} medicine={medicine} mode={mode} />)}</div>
                </section>
              )}
              {!hasFindings && !hasMedicines && (
                <div className="empty-extraction"><FileText size={19} /><p>No specific test values or medicines could be confidently extracted from this document.</p></div>
              )}
              <RecommendationsCard recommendations={result.recommendations} flags={result.clinicalFlags} mode={mode} />
              {isLabReport && result.labResults?.some((item) => item.status === 'high' || item.status === 'low' || item.status === 'critical') && (
                <div className="follow-up-note"><Sparkles size={16} /><span>Some values may need follow-up. Your clinician can interpret these results in the context of your health and history.</span></div>
              )}
              <DocumentChat analysis={result} mode={mode} />
              <DisclaimerBanner />
            </div>
          )}
        </section>
      </main>
      <footer className="site-footer content-width">
        <span className="footer-brand"><span className="brand-mark small"><Sparkles size={14} /></span> MediLens AI</span>
        <span>Designed to inform your care conversation, not replace it.</span>
      </footer>
    </div>
  )
}

export default App

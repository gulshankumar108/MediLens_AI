import { Activity, ClipboardCheck } from 'lucide-react'

function SummaryCard({ result, mode }) {
  const summary = mode === 'clinical' ? result.summary?.clinical : result.summary?.patient
  return (
    <section className="summary-card">
      <div className="summary-icon"><ClipboardCheck size={19} /></div>
      <div className="summary-content">
        <div className="summary-heading"><span className="step-label">{mode === 'clinical' ? 'CLINICAL OVERVIEW' : 'IN A NUTSHELL'}</span><span className="ai-badge"><Activity size={12} /> AI summary</span></div>
        <p>{summary || 'A summary could not be confidently generated from the available document.'}</p>
        {result.patientName && <span className="patient-reference">Document name: {result.patientName}</span>}
      </div>
    </section>
  )
}

export default SummaryCard

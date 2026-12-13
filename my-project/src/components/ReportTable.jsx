import { AlertTriangle, CheckCircle2, CircleHelp, TrendingDown, TrendingUp } from 'lucide-react'

const statusLabels = {
  normal: 'In range',
  high: 'Above range',
  low: 'Below range',
  critical: 'Needs attention',
  unknown: 'Unclear',
}

function StatusIndicator({ status }) {
  const Icon = status === 'high' ? TrendingUp : status === 'low' ? TrendingDown : status === 'critical' ? AlertTriangle : status === 'normal' ? CheckCircle2 : CircleHelp
  return <span className={`result-status status-${status || 'unknown'}`}><Icon size={14} />{statusLabels[status] || statusLabels.unknown}</span>
}

function ReportTable({ results, mode }) {
  return (
    <section className="result-section">
      <div className="result-section-heading">
        <div><span className="step-label">TEST RESULTS</span><h3>{mode === 'clinical' ? 'Extracted measurements' : 'Your results at a glance'}</h3></div>
        <span className="section-count">{results.length} {results.length === 1 ? 'test' : 'tests'}</span>
      </div>
      <div className="table-wrap">
        <table className="results-table">
          <thead><tr><th>Test</th><th>Result</th><th>Reference range</th><th>Status</th><th>{mode === 'clinical' ? 'Clinical note' : 'What this means'}</th></tr></thead>
          <tbody>{results.map((item, index) => (
            <tr key={`${item.test}-${index}`}>
              <td className="test-name">{item.test || 'Unidentified test'}</td>
              <td><strong className="test-value">{item.value || '—'}</strong>{item.unit && <span className="test-unit"> {item.unit}</span>}</td>
              <td className="range-value">{item.referenceRange || 'Not provided'}</td>
              <td><StatusIndicator status={item.status} /></td>
              <td className="test-explanation">{mode === 'clinical' ? (item.clinicalNote || 'No note available.') : (item.explanation || 'No explanation available.')}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <p className="table-note">Reference ranges can vary by lab, age, and other factors. Use the range shown on your original report.</p>
    </section>
  )
}

export default ReportTable

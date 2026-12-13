import { AlertTriangle, ArrowUpRight, Lightbulb } from 'lucide-react'

function RecommendationsCard({ recommendations = [], flags = [], mode }) {
  const urgentFlags = flags.filter((flag) => flag.severity === 'urgent' || flag.severity === 'warning')
  const otherFlags = flags.filter((flag) => flag.severity !== 'urgent' && flag.severity !== 'warning')
  return (
    <section className="recommendations-layout">
      <div className="recommendation-card">
        <div className="recommendation-heading"><span className="recommendation-icon"><Lightbulb size={17} /></span><div><span className="step-label">NEXT STEPS</span><h3>{mode === 'clinical' ? 'Points to consider' : 'Helpful next steps'}</h3></div></div>
        {recommendations.length ? (
          <ul>{recommendations.map((item, index) => <li key={`${item}-${index}`}><span className="list-check"><ArrowUpRight size={13} /></span>{item}</li>)}</ul>
        ) : <p className="no-recommendations">No specific next steps were identified in this document.</p>}
      </div>
      {flags.length > 0 && (
        <div className="flags-card">
          <div className="recommendation-heading"><span className="flag-icon"><AlertTriangle size={17} /></span><div><span className="step-label">CLINICAL FLAGS</span><h3>Items to review</h3></div></div>
          {urgentFlags.length > 0 && <ul className="flag-list">{urgentFlags.map((flag, index) => <li key={`${flag.title}-${index}`}><strong>{flag.title}</strong><span>{flag.detail}</span></li>)}</ul>}
          {otherFlags.length > 0 && <ul className="flag-list quiet-flags">{otherFlags.map((flag, index) => <li key={`${flag.title}-${index}`}><strong>{flag.title}</strong><span>{flag.detail}</span></li>)}</ul>}
        </div>
      )}
    </section>
  )
}

export default RecommendationsCard

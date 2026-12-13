import { FileSearch, LockKeyhole, Sparkles } from 'lucide-react'

function LoadingState({ fileName }) {
  return (
    <div className="loading-panel" role="status" aria-live="polite">
      <div className="scan-visual"><span className="scan-ring ring-one" /><span className="scan-ring ring-two" /><span className="scan-center"><FileSearch size={25} /></span><span className="scan-sparkle"><Sparkles size={17} /></span></div>
      <span className="step-label">WORKING ON YOUR DOCUMENT</span>
      <h2>Reading between the lines.</h2>
      <p>Our AI is reviewing the document and organizing the details into a clearer view.</p>
      {fileName && <span className="loading-file"><FileSearch size={14} /> {fileName}</span>}
      <div className="loading-progress"><span /></div>
      <span className="loading-privacy"><LockKeyhole size={13} /> Securely processing · Not stored by MediLens AI</span>
    </div>
  )
}

export default LoadingState

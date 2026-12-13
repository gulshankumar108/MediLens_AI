import { ShieldAlert } from 'lucide-react'

function DisclaimerBanner() {
  return (
    <aside className="disclaimer-banner">
      <span className="disclaimer-icon"><ShieldAlert size={18} /></span>
      <div><strong>For information only — not medical advice.</strong><p>MediLens AI can make mistakes, especially with unclear handwriting or image quality. It cannot diagnose, prescribe, or replace advice from a qualified healthcare professional. Always verify medicines and results with your doctor or pharmacist.</p></div>
    </aside>
  )
}

export default DisclaimerBanner

import { Stethoscope, UserRound } from 'lucide-react'

function ViewModeToggle({ mode, onChange }) {
  return (
    <div className="view-toggle" role="group" aria-label="Choose explanation level">
      <button className={mode === 'patient' ? 'active' : ''} type="button" onClick={() => onChange('patient')} aria-pressed={mode === 'patient'}>
        <UserRound size={15} /> Patient
      </button>
      <button className={mode === 'clinical' ? 'active' : ''} type="button" onClick={() => onChange('clinical')} aria-pressed={mode === 'clinical'}>
        <Stethoscope size={15} /> Clinical
      </button>
    </div>
  )
}

export default ViewModeToggle

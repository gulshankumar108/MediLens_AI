import { AlertCircle, Clock3, Info, Pill } from 'lucide-react'

function MedicineCard({ medicine, mode }) {
  return (
    <article className="medicine-card">
      <div className="medicine-top">
        <span className="medicine-icon"><Pill size={19} /></span>
        <div className="medicine-title"><h4>{medicine.name || 'Medicine name unclear'}</h4><span>{medicine.strength || 'Strength not identified'}</span></div>
      </div>
      {mode === 'clinical' && medicine.activeIngredients && (
        <div className="medicine-detail"><span>ACTIVE INGREDIENTS</span><p>{medicine.activeIngredients}</p></div>
      )}
      <div className="medicine-fields">
        {medicine.purpose && <div className="medicine-detail"><span>{mode === 'clinical' ? 'INDICATION' : 'WHAT IT IS FOR'}</span><p>{medicine.purpose}</p></div>}
        {(medicine.dosage || medicine.frequency || medicine.duration) && (
          <div className="dosage-row"><Clock3 size={15} /><span>{[medicine.dosage, medicine.frequency, medicine.duration].filter(Boolean).join(' · ')}</span></div>
        )}
        {medicine.instructions && <div className="medicine-detail"><span>{mode === 'clinical' ? 'ADMINISTRATION' : 'HOW TO TAKE'}</span><p>{medicine.instructions}</p></div>}
        {medicine.warnings && <div className="medicine-warning"><AlertCircle size={15} /><span>{medicine.warnings}</span></div>}
        {mode === 'clinical' && medicine.interactions && <div className="interaction-note"><Info size={15} /><span>Potential interactions: {medicine.interactions}</span></div>}
      </div>
    </article>
  )
}

export default MedicineCard

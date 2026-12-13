import { Activity, ArrowUpRight, Sparkles } from 'lucide-react'

function Navbar() {
  return (
    <header className="site-header">
      <nav className="navbar content-width" aria-label="Main navigation">
        <a className="brand" href="#" aria-label="MediLens AI home">
          <span className="brand-mark"><Sparkles size={17} strokeWidth={2.2} /></span>
          <span>MediLens<span className="brand-ai"> AI</span></span>
        </a>
        <div className="nav-center"><Activity size={15} /> Health information, made clearer</div>
        <a className="nav-link" href="#analyze">Analyze a document <ArrowUpRight size={15} /></a>
      </nav>
    </header>
  )
}

export default Navbar

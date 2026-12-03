import {
  BookOpen, Compass, Fingerprint, Hammer, Handshake, Network, Presentation, Waypoints,
} from 'lucide-react'
import './landing-sections.css'

const stages = [
  { name: 'Learn', icon: BookOpen, description: 'Get personalized academic guidance, identify skill gaps, and explore career pathways.' },
  { name: 'Build', icon: Hammer, description: 'Turn what you learn into small, practical projects with clear objectives and deliverables.' },
  { name: 'Prove', icon: Fingerprint, description: 'Submit your work, receive structured feedback, and build an evidence-backed portfolio.' },
  { name: 'Connect', icon: Network, description: 'Discover industry challenges, mentorship, internships, and career opportunities as they become available.' },
]

const opportunities = [
  { name: 'Employer-sponsored challenges', icon: Compass },
  { name: 'Industry-inspired projects', icon: Waypoints },
  { name: 'Technical workshops and mentorship', icon: Presentation },
  { name: 'Internship opportunities', icon: BookOpen },
  { name: 'Opt-in talent discovery', icon: Handshake },
]

export function StudentJourney() {
  return (
    <section className="shell milestone-section" id="how-it-works" tabIndex={-1} aria-labelledby="journey-heading">
      <div className="milestone-intro">
        <h2 id="journey-heading">How Skillowave works</h2>
        <p>Start with what you’re learning. Build something with it, document what you can do, and decide where you want to go next.</p>
      </div>
      <ol className="journey-track" role="list">
        {stages.map(({ name, icon: Icon, description }) => (
          <li key={name}>
            <span className="journey-marker" aria-hidden="true"><Icon size={23} strokeWidth={1.65} /></span>
            <h3>{name}</h3>
            <p>{description}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function IndustryConnection() {
  return (
    <section className="industry-section" id="industry" tabIndex={-1} aria-labelledby="industry-heading">
      <div className="shell milestone-section industry-inner">
        <div className="milestone-intro">
          <p className="section-label">Planned capabilities</p>
          <h2 id="industry-heading">Industry connection</h2>
          <p>Skillowave plans to help students apply their skills to industry challenges and meet people working in fields they want to explore.</p>
        </div>
        <ul className="opportunity-list" role="list">
          {opportunities.map(({ name, icon: Icon }) => (
            <li key={name}><Icon size={20} strokeWidth={1.65} aria-hidden="true" /><span>{name}</span></li>
          ))}
        </ul>
        <p className="opportunity-note">Talent discovery would use only the Career Passport details you choose to share.</p>
      </div>
    </section>
  )
}

export function ClosingInvitation({ onStart }: { onStart: () => void }) {
  return (
    <section className="closing-invitation" aria-labelledby="closing-heading">
      <div className="shell closing-inner">
        <h2 id="closing-heading">Your next opportunity starts with what you build today.</h2>
        <div>
          <p>Start connecting your education to practical experience, demonstrable skills, and a future you’re ready for.</p>
          <button className="button closing-button" type="button" onClick={onStart}>Start building with Skillowave</button>
        </div>
      </div>
    </section>
  )
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <a className="wordmark" href="#home">
          <img src={import.meta.env.BASE_URL + 'skillowave.svg'} width="32" height="32" alt="" />
          Skillowave
        </a>
        <nav className="footer-nav" aria-label="Footer navigation">
          <a href="#how-it-works">How it works</a>
          <a href="#career-passport">Career Passport</a>
          <a href="#industry">Industry connection</a>
        </nav>
      </div>
    </footer>
  )
}

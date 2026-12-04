import {
  BookOpen, Compass, Fingerprint, Hammer, Handshake, MessagesSquare, Network, Presentation, Waypoints,
} from 'lucide-react'
import './landing-sections.css'

const stages = [
  { name: 'Learn', icon: BookOpen, description: 'Get personalized academic guidance, identify skill gaps, and explore career pathways.' },
  { name: 'Build', icon: Hammer, description: 'Turn what you learn into small, practical projects with clear objectives, deliverables, and estimated effort.' },
  { name: 'Prove', icon: Fingerprint, description: 'Submit your work, receive structured feedback, and collect evidence of what you can do.' },
  { name: 'Connect', icon: Network, description: 'Discover industry challenges, mentorship, internships, and career opportunities as they become available.' },
]

const opportunities = [
  { name: 'Employer-sponsored challenges', icon: Compass },
  { name: 'Industry-inspired projects', icon: Waypoints },
  { name: 'Technical workshops', icon: Presentation },
  { name: 'Mentorship opportunities', icon: MessagesSquare },
  { name: 'Internship opportunities', icon: BookOpen },
  { name: 'Opt-in talent discovery', icon: Handshake },
]

export function StudentJourney() {
  return (
    <section className="shell milestone-section" id="how-it-works" tabIndex={-1} aria-labelledby="journey-heading">
      <div className="milestone-intro">
        <h2 id="journey-heading">Learn. Build. Prove. Connect.</h2>
        <p>Coursework teaches concepts. Early-career applications often ask for examples of how you’ve used them. Skillowave helps you turn classwork into practical projects, document what you can do, and decide where to go next.</p>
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
          <p className="section-label">Industry ecosystem demo</p>
          <h2 id="industry-heading">Connecting students with industry</h2>
          <p>Explore fictional company briefs, internships, and mentorship opportunities to see how coursework could connect to industry practice.</p>
          <ol className="industry-path" role="list" aria-label="Path from student work to industry">
            <li>Student projects</li>
            <li>Demonstrated skills</li>
            <li>Industry opportunities</li>
          </ol>
          <a className="button button-secondary compact industry-demo-link" href={import.meta.env.BASE_URL + 'industry'}>Explore the Industry Hub demo</a>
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

export function Sustainability() {
  return (
    <section id="business-model" className="shell milestone-section landing-sustainability" tabIndex={-1} aria-labelledby="sustainability-heading">
      <div className="milestone-intro">
        <p className="section-label">Proposed business model</p>
        <h2 id="sustainability-heading">Free core tools for students</h2>
        <p>Planning, building project evidence, and controlling what you share would remain available at no cost to students.</p>
      </div>
      <dl>
        <div><dt>For institutions</dt><dd>Paid program tools could help schools organize learning-to-career activities and support students across cohorts.</dd></div>
        <div><dt>For employers</dt><dd>Paid challenge hosting and opt-in talent discovery could help fund the student tools. Students would decide what employers can see.</dd></div>
      </dl>
    </section>
  )
}

export function ClosingInvitation() {
  return (
    <section className="closing-invitation" aria-labelledby="closing-heading">
      <div className="shell closing-inner">
        <h2 id="closing-heading">Your next opportunity starts with what you build today.</h2>
        <div>
          <p>Connect your education to practical experience, demonstrable skills, and a future you’re ready for.</p>
          <a className="button closing-button" href={import.meta.env.BASE_URL + 'dashboard'}>Start building with Skillowave</a>
        </div>
      </div>
    </section>
  )
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <div className="footer-brand">
          <a className="wordmark" href="#home">
            <img src={import.meta.env.BASE_URL + 'skillowave.svg'} width="32" height="32" alt="" />
            Skillowave
          </a>
          <p>Turn what you learn into practical projects and a portfolio that shows what you can do.</p>
        </div>
        <nav className="footer-nav" aria-labelledby="footer-product">
          <h2 id="footer-product">Product</h2>
          <a href="#how-it-works">How it works</a>
          <a href="#career-passport">Career Passport</a>
          <a href="#industry">Industry connection</a>
          <a href="#business-model">Business model</a>
        </nav>
        <nav className="footer-nav" aria-labelledby="footer-resources">
          <h2 id="footer-resources">Student resources</h2>
          <a href="#features">Sample study plan</a>
          <a href="#sample-project">Sample student project</a>
        </nav>
        <p className="footer-copyright">© {new Date().getFullYear()} Skillowave</p>
      </div>
    </footer>
  )
}

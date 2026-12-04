import { BriefcaseBusiness, FolderCheck, Layers3, ScanLine } from 'lucide-react'
import { SiteHeader } from './components/SiteHeader'
import { ProjectShowcase } from './components/ProjectShowcase'
import { CareerPassport } from './components/CareerPassport'
import { LearningExperience } from './components/LearningExperience'
import { ClosingInvitation, IndustryConnection, Sustainability, SiteFooter, StudentJourney } from './components/LandingSections'

const outcomes = [
  { icon: Layers3, label: 'Practical projects' },
  { icon: ScanLine, label: 'Demonstrable skills' },
  { icon: FolderCheck, label: 'Evidence-backed portfolio' },
  { icon: BriefcaseBusiness, label: 'Career opportunities' },
]

export function LandingPage() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div id="home" tabIndex={-1}>
        <SiteHeader />
        <main id="main" tabIndex={-1}>
          <section className="shell hero" aria-labelledby="hero-title">
            <div className="hero-copy">
              <h1 id="hero-title">
                Your degree tells people what you studied.{' '}
                <span>Your work shows <span className="hero-underline">what you can do</span>.</span>
              </h1>
              <p className="hero-description">
                Skillowave helps students connect their academic learning to practical projects, build demonstrable skills, and graduate with a portfolio backed by real evidence.
              </p>
              <div className="hero-actions">
                <a className="button button-primary" href={import.meta.env.BASE_URL + 'dashboard'}>Open demo dashboard</a>
                <a className="button button-secondary" href="#how-it-works">See how it works</a>
              </div>
            </div>
            <ProjectShowcase />
          </section>
          <section className="outcomes" id="for-students" tabIndex={-1} aria-label="Student outcomes">
            <ul className="shell outcomes-list">
              {outcomes.map(({ icon: Icon, label }) => (
                <li key={label}><Icon size={21} aria-hidden="true" />{label}</li>
              ))}
            </ul>
          </section>
          <StudentJourney />
          <LearningExperience />
          <CareerPassport />
          <IndustryConnection />
          <Sustainability />
          <ClosingInvitation />
        </main>
        <SiteFooter />
      </div>
    </>
  )
}

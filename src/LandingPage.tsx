import { BriefcaseBusiness, FolderCheck, Layers3, ScanLine } from 'lucide-react'
import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { SiteHeader, type AccountAction } from './components/SiteHeader'
import { ProjectShowcase } from './components/ProjectShowcase'
import { CareerPassport } from './components/CareerPassport'
import { LearningExperience } from './components/LearningExperience'
import { ClosingInvitation, IndustryConnection, SiteFooter, StudentJourney } from './components/LandingSections'

const outcomes = [
  { icon: Layers3, label: 'Practical projects' },
  { icon: ScanLine, label: 'Demonstrable skills' },
  { icon: FolderCheck, label: 'Evidence-backed portfolio' },
  { icon: BriefcaseBusiness, label: 'Career opportunities' },
]

export function LandingPage() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [action, setAction] = useState<AccountAction>('Start building')

  function showAccountPreview(nextAction: AccountAction) {
    flushSync(() => setAction(nextAction))
    dialog.current?.showModal()
  }

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div id="home" tabIndex={-1}>
        <SiteHeader onAccountAction={showAccountPreview} />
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
                <button className="button button-primary" type="button" onClick={() => showAccountPreview('Start building')}>
                  Start building
                </button>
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
          <ClosingInvitation onStart={() => showAccountPreview('Start building')} />
        </main>
        <SiteFooter />
      </div>
      <dialog className="account-dialog" id="account-preview" ref={dialog} aria-labelledby="account-title" aria-describedby="account-description">
        <h2 id="account-title">{action}</h2>
        <p id="account-description">Student accounts will open in a future release. Explore a sample project or try the student dashboard with fictional data.</p>
        <div className="dialog-actions flex-wrap">
          <form method="dialog"><button className="button button-secondary compact" autoFocus>Close</button></form>
          <a className="button button-primary compact" href="#sample-project" onClick={() => dialog.current?.close()}>View project</a>
          <a className="button button-primary compact" href={import.meta.env.BASE_URL + 'dashboard'}>Open demo dashboard</a>
        </div>
      </dialog>
    </>
  )
}

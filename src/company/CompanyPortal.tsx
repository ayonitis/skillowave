import { ArrowRight, BriefcaseBusiness, Building2, Compass, Fingerprint, LogOut, Menu, Settings, UsersRound } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { activeAccount, type CompanyAccount } from '../auth/auth-store'
import { CompanyProfilePage } from './CompanyProfilePage'
import { companyProfileCompletion, companyProfileKey, companyVerificationRequestKey, companyVerificationRequirements, loadCompanyProfile } from './company-profile'
import './company.css'

const links = [
  { id: '', label: 'Industry Hub', icon: Compass },
  { id: 'profile', label: 'Company Profile', icon: Building2 },
  { id: 'jobs', label: 'Job Posts', icon: BriefcaseBusiness },
  { id: 'applicants', label: 'Applicants', icon: UsersRound },
  { id: 'talent', label: 'Talent Discovery', icon: Fingerprint },
  { id: 'settings', label: 'Settings', icon: Settings },
]

const future = {
  jobs: { title: 'Job Posts', empty: 'No job posts yet', description: 'Future hiring tools will let your team publish internships and early-career opportunities from this workspace.' },
  applicants: { title: 'Applicants', empty: 'No applications yet', description: 'Applications will appear here once postings can accept them. Your team will be able to review applicants in one place.' },
  talent: { title: 'Talent Discovery', empty: 'Talent search is planned', description: 'In a later milestone, explore demonstrated skills and project evidence that students have explicitly chosen to share.' },
}

function href(section = '') {
  return import.meta.env.BASE_URL + 'company' + (section ? '/' + section : '')
}

function CompanyHub({ account }: { account: CompanyAccount }) {
  const [profile, setProfile] = useState(() => loadCompanyProfile(account))
  const { complete, total } = companyProfileCompletion(profile)
  const requirements = companyVerificationRequirements(profile)
  const ready = requirements.filter(requirement => requirement.complete).length

  useEffect(() => {
    function refreshProfile() {
      if (activeAccount()?.id === account.id) setProfile(loadCompanyProfile(account))
    }

    function restoreProfile(event: PageTransitionEvent) {
      if (event.persisted) refreshProfile()
    }

    function syncProfile(event: StorageEvent) {
      if (event.storageArea === localStorage && (
        event.key === companyProfileKey(account.id) || event.key === companyVerificationRequestKey(account.id)
      )) refreshProfile()
    }

    window.addEventListener('pageshow', restoreProfile)
    window.addEventListener('storage', syncProfile)
    return () => {
      window.removeEventListener('pageshow', restoreProfile)
      window.removeEventListener('storage', syncProfile)
    }
  }, [account])

  return (
    <>
      <header className="company-intro">
        <p className="company-eyebrow">Recruiter workspace · Local demo</p>
        <h1>Welcome, {profile.companyName}</h1>
        <p>Start with your company presence and preview how recruitment tools will fit together.</p>
      </header>
      <div className="company-hub-grid">
        <section className="company-panel company-profile-summary" aria-labelledby="company-profile-summary">
          <h2 id="company-profile-summary">Company profile</h2>
          <p>{complete} of {total} profile details complete</p>
          <div
            className="company-profile-progress"
            role="progressbar"
            aria-label="Company profile completion"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={complete}
          >
            <span style={{ width: (100 * complete / total) + '%' }} />
          </div>
          <div className="company-verification">
            <span data-verification={profile.verification}>{profile.verification}</span>
            <p>{ready} of {requirements.length} verification requirements complete</p>
            {profile.verification === 'Verification pending' && <p>Your demo request is awaiting review.</p>}
          </div>
          <a className="button button-primary compact" href={href('profile')}>Manage company profile</a>
        </section>
        <section className="company-panel" aria-labelledby="company-activity-heading">
          <h2 id="company-activity-heading">Recruitment activity</h2>
          <ul className="company-empty-list" role="list">
            <li><BriefcaseBusiness size={18} aria-hidden="true" /><div><h3>Active job posts</h3><p>No job posts yet.</p></div></li>
            <li><UsersRound size={18} aria-hidden="true" /><div><h3>Applications</h3><p>No applications yet.</p></div></li>
          </ul>
        </section>
      </div>
      <section className="company-next" aria-labelledby="company-next-heading">
        <h2 id="company-next-heading">Explore recruitment tools</h2>
        <div>
          <a className="button button-secondary compact" href={href('jobs')}>Preview Job Posts <ArrowRight size={16} aria-hidden="true" /></a>
          <a className="button button-secondary compact" href={href('talent')}>Preview Talent Discovery <ArrowRight size={16} aria-hidden="true" /></a>
        </div>
      </section>
    </>
  )
}

export function CompanyPortal({ account, section, onSignOut }: { account: CompanyAccount; section: string; onSignOut: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const current = links.find(link => link.id === section)
  const upcoming = section === 'jobs' || section === 'applicants' || section === 'talent' ? future[section] : undefined

  return (
    <div className="company-shell">
      <a className="skip-link" href="#company-main">Skip to content</a>
      <header className="company-masthead">
        <a className="company-brand" href={href()}>
          <img src={import.meta.env.BASE_URL + 'skillowave.svg'} width="34" height="34" alt="" />
          Skillowave
        </a>
        <span className="company-workspace-label">Company workspace</span>
        <button className="button button-secondary compact" type="button" onClick={onSignOut}>
          <LogOut size={16} aria-hidden="true" /> Sign out
        </button>
      </header>
      <div className="company-body">
        <div className="company-sidebar" onKeyDown={event => {
          if (event.key === 'Escape' && menuOpen) {
            setMenuOpen(false)
            menuButton.current?.focus()
          }
        }}>
          <button
            className="company-menu-button button button-secondary compact"
            ref={menuButton}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="company-navigation"
            onClick={() => setMenuOpen(open => !open)}
          >
            <Menu size={18} aria-hidden="true" /> Company navigation
          </button>
          <nav aria-label="Company workspace" id="company-navigation" data-open={menuOpen}>
            <ul role="list">
              {links.map(({ id, label, icon: Icon }) => (
                <li key={id}>
                  <a href={href(id)} aria-current={section === id ? 'page' : undefined}>
                    <Icon size={18} aria-hidden="true" /> {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <main id="company-main" className="company-main" tabIndex={-1}>
          {section === '' && <CompanyHub account={account} />}
          {section === 'profile' && <CompanyProfilePage account={account} />}
          {upcoming && (
            <>
              <header className="company-intro">
                <p className="company-eyebrow">Recruiter workspace · Feature preview</p>
                <h1>{upcoming.title}</h1>
              </header>
              <section className="company-panel company-placeholder" aria-labelledby="company-empty-heading">
                <h2 id="company-empty-heading">{upcoming.empty}</h2>
                <p>{upcoming.description}</p>
                <a className="button button-secondary compact" href={href()}>Back to Industry Hub</a>
              </section>
            </>
          )}
          {section === 'settings' && (
            <>
              <header className="company-intro">
                <p className="company-eyebrow">Recruiter workspace</p>
                <h1>Settings</h1>
              </header>
              <section className="company-panel company-placeholder" aria-labelledby="company-session-heading">
                <h2 id="company-session-heading">Demo session</h2>
                <p>Signed in as {account.username} ({account.email}). This company account and session are stored in this browser.</p>
                <button className="button button-secondary compact" type="button" onClick={onSignOut}>Sign out of company workspace</button>
              </section>
            </>
          )}
          {!current && (
            <section className="company-panel company-placeholder" aria-labelledby="company-unavailable-heading">
              <h1 id="company-unavailable-heading">Company page unavailable</h1>
              <a className="button button-secondary compact" href={href()}>Back to Industry Hub</a>
            </section>
          )}
        </main>
      </div>
    </div>
  )
}

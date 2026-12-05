import { useEffect, useState } from 'react'
import { ArrowUpRight, Building2, Mail } from 'lucide-react'
import { publicCompanyById } from '../company/company-profile'
import { findCompanyJob } from '../recruitment/company-jobs'
import { formatJobDate, isClosed, jobsPath } from '../recruitment/jobs'
import {
  discoverySettingsPath, isDiscoveryStorageKey, loadStudentInvitations, respondToInvitation, type Invitation,
} from './discovery-store'
import './student-discovery.css'

function InviteCompany({ companyId }: { companyId: string }) {
  const company = publicCompanyById(companyId)
  if (!company) return <p>Company profile unavailable</p>
  return (
    <div className="student-invite-company">
      {company.logo && <img width="42" height="42" src={company.logo} alt="" />}
      <div>
        <p>{company.companyName} · {company.verification}</p>
        <details>
          <summary>View company profile</summary>
          {(company.industry || company.location || company.companySize) && (
            <p>{[company.industry, company.location, company.companySize].filter(Boolean).join(' · ')}</p>
          )}
          {company.about && <p>{company.about}</p>}
          {!!(company.website || company.linkedin) && (
            <ul role="list" className="student-discovery-links">
              {company.website && <li><a href={company.website} target="_blank" rel="noreferrer">Company website</a></li>}
              {company.linkedin && <li><a href={company.linkedin} target="_blank" rel="noreferrer">Official LinkedIn</a></li>}
            </ul>
          )}
        </details>
      </div>
    </div>
  )
}

export function StudentInvitations() {
  const [invitations, setInvitations] = useState(loadStudentInvitations)
  const [working, setWorking] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    function refresh() {
      setInvitations(loadStudentInvitations())
    }
    function sync(event: StorageEvent) {
      if (event.storageArea === localStorage && isDiscoveryStorageKey(event.key)) refresh()
    }
    window.addEventListener('storage', sync)
    window.addEventListener('pageshow', refresh)
    window.addEventListener('focus', refresh)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('pageshow', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [])

  async function respond(invitation: Invitation, response: 'Accepted' | 'Declined') {
    if (working) return
    setWorking(invitation.id)
    setError('')
    setNotice('')
    try {
      const next = await respondToInvitation(invitation.id, response)
      setInvitations(loadStudentInvitations())
      if (response === 'Accepted' && next.status === 'Accepted') {
        window.location.assign(jobsPath + '/' + encodeURIComponent(next.jobId) + '/apply')
      } else if (next.status === 'Declined') {
        setNotice('Invitation declined. You can still browse and apply for jobs.')
      } else {
        setNotice('This invitation is no longer active.')
      }
    } catch (cause) {
      setInvitations(loadStudentInvitations())
      setError(cause instanceof Error ? cause.message : 'Could not respond to this invitation.')
    } finally {
      setWorking(null)
    }
  }

  return (
    <div className="student-discovery">
      <header className="student-discovery-heading">
        <p className="student-discovery-kicker">Job Recruitment</p>
        <h1>Invitations</h1>
        <p>Review invitations from companies in this browser. Accepting opens a job application for you to complete and submit yourself.</p>
      </header>
      <nav className="student-discovery-links" aria-label="Recruitment links">
        <a href={jobsPath}>Browse jobs</a>
        <a href={discoverySettingsPath}>Manage Talent Discovery</a>
      </nav>
      {error && <p role="alert" className="student-discovery-error">{error}</p>}
      {notice && <p role="status" className="student-discovery-feedback">{notice}</p>}
      {invitations.length === 0 ? (
        <section className="student-discovery-panel student-invite-empty" aria-labelledby="student-invite-empty">
          <Mail size={27} aria-hidden="true" />
          <h2 id="student-invite-empty">No invitations yet</h2>
          <p>Invitations from recruiting companies will appear here. You can browse jobs and apply at any time.</p>
          <a className="button button-secondary compact" href={jobsPath}>Find a vacancy</a>
        </section>
      ) : (
        <ul role="list" className="student-invite-list">
          {invitations.map(invitation => {
            const job = findCompanyJob(invitation.jobId)
            const vacancy = jobsPath + '/' + encodeURIComponent(invitation.jobId)
            const open = !!job && !isClosed(job)
            return (
              <li key={invitation.id} className="student-discovery-panel student-invite">
                <header>
                  <span className="student-invite-mark"><Building2 size={22} aria-hidden="true" /></span>
                  <div><h2>{invitation.jobTitle}</h2><InviteCompany companyId={invitation.companyId} /></div>
                  <span className="student-discovery-status" data-status={invitation.status === 'Accepted' ? 'active' : invitation.status.toLowerCase()}>
                    {invitation.status}
                  </span>
                </header>
                <p className="student-invite-message">{invitation.message}</p>
                <dl>
                  <div><dt>Received</dt><dd><time dateTime={invitation.createdAt}>{formatJobDate(invitation.createdAt)}</time></dd></div>
                  <div><dt>Reference</dt><dd>{invitation.id}</dd></div>
                </dl>
                <div className="student-discovery-actions">
                  {job && <a href={vacancy} className="button button-secondary compact">View vacancy <ArrowUpRight size={15} aria-hidden="true" /></a>}
                  {invitation.status === 'Pending' && open && (
                    <button type="button" className="button button-primary compact" disabled={!!working}
                      onClick={() => void respond(invitation, 'Accepted')}>Accept invitation</button>
                  )}
                  {invitation.status === 'Pending' && (
                    <button type="button" className="button button-secondary compact" disabled={!!working}
                      onClick={() => void respond(invitation, 'Declined')}>Decline invitation</button>
                  )}
                  {invitation.status === 'Accepted' && open && <a href={vacancy + '/apply'} className="button button-primary compact">Open application</a>}
                  {!open && <span className="student-discovery-feedback">This vacancy is no longer accepting applications.</span>}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

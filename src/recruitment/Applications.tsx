import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, ClipboardList } from 'lucide-react'
import { PacketPreview } from './ApplicationMaterials'
import { JobNavigation } from './JobBoard'
import { applicationsPath, formatJobDate, isClosed, jobsPath, type Job, type JobCompany } from './jobs'
import { studentKey } from '../auth/auth-store'
import { loadApplications, loadDrafts, recruitmentStorageKey, sharedApplicationsKey, withdrawApplication, type SubmittedApplication } from './recruitment-state'
import './applications.css'

export function ApplicationStatus({ status }: { status: SubmittedApplication['status'] | 'Draft' }) {
  return <span className="sw-application-status" data-status={status.toLowerCase()}>{status}</span>
}

const statusDateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

function LatestUpdate({ at }: { at: string }) {
  return <time dateTime={at}>{statusDateFormat.format(new Date(at))}</time>
}

function ApplicationRecord({ app, companyName }: { app: SubmittedApplication; companyName: string }) {
  const materials = app.materials.map(item => item.label)
  return (
    <li className="sw-application-card sw-application-record">
      <div>
        <h2>{app.jobTitle}</h2>
        <p>{companyName}</p>
      </div>
      <ApplicationStatus status={app.status} />
      <dl>
        <div><dt>Submitted</dt><dd>{formatJobDate(app.submittedAt)}</dd></div>
        <div><dt>Latest update</dt><dd><LatestUpdate at={app.updatedAt} /></dd></div>
        <div><dt>Reference</dt><dd>{app.reference}</dd></div>
        <div><dt>Selected materials</dt><dd>{materials.join(', ') || 'No additional materials'}</dd></div>
      </dl>
      <a className="button button-secondary compact" href={applicationsPath + '/' + app.reference}>
        View application <ArrowRight size={16} aria-hidden="true" />
      </a>
    </li>
  )
}

export function Applications({ applicationId, jobs, companies }: { applicationId?: string; jobs: Job[]; companies: Record<string, JobCompany> }) {
  const [applications, setApplications] = useState(loadApplications)
  const [withdrawing, setWithdrawing] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.storageArea === localStorage && [null, sharedApplicationsKey, studentKey(recruitmentStorageKey)].includes(event.key)) {
        setApplications(loadApplications())
      }
    }
    function restore(event: PageTransitionEvent) {
      if (event.persisted) setApplications(loadApplications())
    }
    window.addEventListener('storage', sync)
    window.addEventListener('pageshow', restore)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('pageshow', restore)
    }
  }, [])
  const drafts = loadDrafts()
  const draftJobs = jobs.filter(job => Object.hasOwn(drafts, job.id) && !applications.some(app => app.jobId === job.id))
  const application = applications.find(app => app.reference === applicationId)

  if (applicationId) {
    return (
      <div className="sw-recruitment-application">
        <a className="sw-application-back" href={applicationsPath}><ArrowLeft size={16} aria-hidden="true" /> My Applications</a>
        {application ? (
          <>
            <header className="sw-application-heading">
              <p className="sw-application-kicker">Demo recruitment · Application details</p>
              <h1>{application.jobTitle}</h1>
              <p>{companies[application.companyId]?.name || application.companyName}</p>
            </header>
            <section className="sw-application-card" aria-label="Submitted application">
              <dl className="sw-application-facts">
                <div><dt>Status</dt><dd><ApplicationStatus status={application.status} /></dd></div>
                <div><dt>Submitted</dt><dd>{formatJobDate(application.submittedAt)}</dd></div>
                <div><dt>Latest update</dt><dd><LatestUpdate at={application.updatedAt} /></dd></div>
                <div><dt>Reference</dt><dd>{application.reference}</dd></div>
                {application.withdrawnAt && <div><dt>Withdrawn</dt><dd>{formatJobDate(application.withdrawnAt)}</dd></div>}
              </dl>
              <p className="sw-application-note">This snapshot contains the information you shared for this application. It stays within this browser.</p>
              <PacketPreview packet={application} />
              {application.history.length > 1 && <section aria-labelledby="student-status-history">
                <h2 id="student-status-history">Status history</h2>
                <ul role="list">{application.history.map((change, index) => (
                  <li key={change.at + index}>{change.status} · <time dateTime={change.at}>{formatJobDate(change.at)}</time></li>
                ))}</ul>
              </section>}
              {notice && <p role="status">{notice}</p>}
              {error && <p className="sw-application-error" role="alert">{error}</p>}
              {application.status !== 'Withdrawn' && (
                confirming ? (
                  <div className="sw-application-withdraw">
                    <p>Withdraw this demo application? It will remain in your history and you won’t be able to submit another for the same vacancy.</p>
                    <div className="sw-application-actions">
                      <button className="button button-secondary compact" type="button" disabled={withdrawing} onClick={() => { setConfirming(false); setError('') }}>Keep application</button>
                      <button className="button button-primary compact" type="button" disabled={withdrawing} onClick={async () => {
                        try {
                          setWithdrawing(true)
                          setApplications(await withdrawApplication(application.reference))
                          setConfirming(false)
                          setNotice('Demo application withdrawn.')
                          setError('')
                        } catch (cause) {
                          setError(cause instanceof Error ? cause.message : 'The demo application could not be withdrawn.')
                        } finally {
                          setWithdrawing(false)
                        }
                      }}>Confirm withdrawal</button>
                    </div>
                  </div>
                ) : <div className="sw-application-actions">
                  <button className="button button-secondary compact" type="button" onClick={() => setConfirming(true)}>Withdraw demo application</button>
                </div>
              )}
            </section>
          </>
        ) : (
          <section className="sw-application-card">
            <h1>Application not found</h1>
            <p>This application isn’t available in your demo workspace.</p>
            <a className="button button-primary compact" href={applicationsPath}>View My Applications</a>
          </section>
        )}
      </div>
    )
  }

  return (
    <div className="sw-recruitment-application">
      <header className="sw-application-heading">
        <p className="sw-application-kicker">Demo recruitment · Tracking</p>
        <h1>My Applications</h1>
        <p>Pick up a draft or review what you included in a submission. Demo applications stay in this browser.</p>
      </header>
      <JobNavigation active="applications" />
      {applications.length > 0 && <section aria-labelledby="sw-submissions">
        <h2 id="sw-submissions" className="sw-application-section-heading">Submission history</h2>
        <ul className="sw-application-list">{applications.map(app => <ApplicationRecord key={app.reference} app={app} companyName={companies[app.companyId]?.name || app.companyName} />)}</ul>
      </section>}
      {draftJobs.length > 0 && <section aria-labelledby="sw-drafts">
        <h2 id="sw-drafts" className="sw-application-section-heading">Drafts</h2>
        <ul className="sw-application-list">
          {draftJobs.map(job => (
            <li className="sw-application-card sw-application-record" key={job.id}>
              <div><h3>{job.title}</h3><p>{companies[job.companyId].name}</p></div>
              <ApplicationStatus status="Draft" />
              <p>{isClosed(job) ? 'This vacancy is closed.' : 'Step ' + (drafts[job.id].step + 1) + ' of 4. Nothing has been submitted.'}</p>
              <a className="button button-secondary compact" href={jobsPath + '/' + job.id + (isClosed(job) ? '' : '/apply')}>
                {isClosed(job) ? 'View vacancy' : 'Resume application'} <ArrowRight size={16} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </section>}
      {!applications.length && !draftJobs.length && (
        <section className="sw-application-card sw-application-empty">
          <ClipboardList size={26} aria-hidden="true" />
          <h2>No applications yet</h2>
          <p>When you start or submit a demo application, you’ll find it here.</p>
          <a className="button button-primary compact" href={jobsPath}>Find a vacancy</a>
        </section>
      )}
    </div>
  )
}

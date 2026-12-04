import { ArrowLeft, ArrowRight, ClipboardList, LockKeyhole } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { activeAccount, type CompanyAccount } from '../auth/auth-store'
import { PacketPreview } from '../recruitment/ApplicationMaterials'
import { companyJobsStorageKey, loadCompanyJobs } from '../recruitment/company-jobs'
import { formatJobDate, type Job } from '../recruitment/jobs'
import {
  applicationStatuses, loadCompanyApplications, recruiterApplicationStatuses, sharedApplicationsKey,
  updateApplicationStatus, type RecruiterApplicationStatus, type SubmittedApplication,
} from '../recruitment/recruitment-state'
import '../recruitment/applications.css'
import './company-applicants.css'

const applicantsPath = import.meta.env.BASE_URL + 'company/applicants'
const companyJobsPath = import.meta.env.BASE_URL + 'company/jobs'

function applicationUrl(reference: string) {
  return applicantsPath + '?' + new URLSearchParams({ application: reference })
}

function Status({ status }: { status: SubmittedApplication['status'] }) {
  return <span className="company-applicant-status" data-status={status}>{status}</span>
}

function ApplicationDetail({ application, vacancy, onUpdate }: {
  application: SubmittedApplication
  vacancy?: Job
  onUpdate: () => void
}) {
  const [selection, setSelection] = useState<RecruiterApplicationStatus>(
    application.status === 'Withdrawn' ? 'Submitted' : application.status,
  )
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (application.status !== 'Withdrawn') setSelection(application.status)
  }, [application.status])

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || application.status === 'Withdrawn' || selection === application.status) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const updated = await updateApplicationStatus(application.reference, selection, application.updatedAt)
      onUpdate()
      setNotice('Application status updated to ' + updated.status + '.')
    } catch (cause) {
      onUpdate()
      setError(cause instanceof Error ? cause.message : 'Could not update the application status.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <a className="company-applicants-back" href={applicantsPath}><ArrowLeft size={16} aria-hidden="true" /> Back to applicants</a>
      <header className="company-intro">
        <p className="company-eyebrow">Submitted application</p>
        <h1>{application.name}</h1>
        <p>{application.jobTitle}</p>
      </header>
      <div className="company-applicant-detail">
        <section className="company-panel company-applicant-packet" aria-labelledby="applicant-packet-title">
          <h2 id="applicant-packet-title">Application packet</h2>
          <p><LockKeyhole size={16} aria-hidden="true" /> Only the information the student included at submission appears here.</p>
          <PacketPreview packet={application} />
        </section>
        <aside className="company-panel company-applicant-review" aria-labelledby="applicant-review-title">
          <h2 id="applicant-review-title">Review application</h2>
          <dl>
            <div><dt>Vacancy at submission</dt><dd>{application.jobTitle}</dd></div>
            {vacancy && <div><dt>Current vacancy</dt><dd><a className="company-applicant-job-link" href={companyJobsPath + '?' + new URLSearchParams({ job: vacancy.id })}>{vacancy.title}</a></dd></div>}
            <div><dt>Reference</dt><dd>{application.reference}</dd></div>
            <div><dt>Submitted</dt><dd><time dateTime={application.submittedAt}>{formatJobDate(application.submittedAt)}</time></dd></div>
            <div><dt>Current status</dt><dd><Status status={application.status} /></dd></div>
          </dl>
          {application.status === 'Withdrawn' ? (
            <p>The student withdrew this application. Recruiter status updates are closed.</p>
          ) : (
            <form className="company-applicant-update" onSubmit={save}>
              <label htmlFor="applicant-status">Update application status</label>
              <select id="applicant-status" disabled={busy} value={selection}
                onChange={event => setSelection(event.currentTarget.value as RecruiterApplicationStatus)}>
                {recruiterApplicationStatuses.map(status => <option key={status}>{status}</option>)}
              </select>
              <button type="submit" disabled={busy || selection === application.status} className="button button-primary compact">
                {busy ? 'Saving…' : 'Save status'}
              </button>
            </form>
          )}
          {error && <p className="company-applicant-error" role="alert">{error}</p>}
          {notice && <p role="status">{notice}</p>}
          <section className="company-applicant-history" aria-labelledby="applicant-history-title">
            <h3 id="applicant-history-title">Status history</h3>
            <ol role="list">
              {application.history.slice().reverse().map((entry, index) => (
                <li key={entry.at + index}><span>{entry.status}</span><time dateTime={entry.at}>{formatJobDate(entry.at)}</time></li>
              ))}
            </ol>
          </section>
        </aside>
      </div>
    </>
  )
}

export function CompanyApplicants({ account }: { account: CompanyAccount }) {
  const params = new URLSearchParams(window.location.search)
  const reference = params.get('application')
  const [applications, setApplications] = useState(loadCompanyApplications)
  const [jobs, setJobs] = useState<Job[]>(loadCompanyJobs)
  const [jobId, setJobId] = useState(params.get('job') ?? '')
  const [status, setStatus] = useState('')
  const [query, setQuery] = useState('')

  function refresh() {
    if (activeAccount()?.id !== account.id) return
    setApplications(loadCompanyApplications())
    setJobs(loadCompanyJobs())
  }

  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.storageArea === localStorage && (
        event.key === sharedApplicationsKey || event.key === companyJobsStorageKey || event.key === null
      )) refresh()
    }

    window.addEventListener('storage', handleStorage)
    window.addEventListener('pageshow', refresh)
    return () => {
      window.removeEventListener('storage', handleStorage)
      window.removeEventListener('pageshow', refresh)
    }
  }, [account.id])

  if (reference) {
    const application = applications.find(item => item.reference === reference)
    return application ? <ApplicationDetail key={application.reference} application={application} vacancy={jobs.find(job => job.id === application.jobId)} onUpdate={refresh} /> : (
      <>
        <a className="company-applicants-back" href={applicantsPath}><ArrowLeft size={16} aria-hidden="true" /> Back to applicants</a>
        <section className="company-panel">
          <h1>Application unavailable</h1>
          <p>This application reference is unavailable in your company workspace.</p>
        </section>
      </>
    )
  }

  const activeCount = applications.filter(item => item.status !== 'Withdrawn' && item.status !== 'Rejected' && item.status !== 'Accepted').length
  const newCount = applications.filter(item => item.status === 'Submitted').length
  const queryText = query.trim().toLowerCase()
  const vacancies = new Map(jobs.filter(job => job.lifecycle !== 'draft').map(job => [job.id, job.title]))
  for (const item of applications) {
    if (!vacancies.has(item.jobId)) vacancies.set(item.jobId, item.jobTitle)
  }
  const visible = applications.filter(item =>
    (!jobId || item.jobId === jobId)
      && (!status || item.status === status)
      && (!queryText || [item.name, item.jobTitle, item.reference].some(value => value.toLowerCase().includes(queryText))),
  )
  const filtering = Boolean(jobId || status || queryText)

  return (
    <>
      <header className="company-intro">
        <p className="company-eyebrow">Recruiter workspace · Local demo</p>
        <h1>Applicants</h1>
        <p>Review submissions to your vacancies, see what students chose to share, and update their application status.</p>
      </header>
      {applications.length ? (
        <>
          <dl className="company-applicant-counts" aria-label="Application overview">
            <div><dt>Total applications</dt><dd>{applications.length}</dd></div>
            <div><dt>Active applications</dt><dd>{activeCount}</dd></div>
            <div><dt>New submissions</dt><dd>{newCount}</dd></div>
          </dl>
          <section className="company-panel company-applicant-filters" aria-label="Find applications">
            <div>
              <label htmlFor="applicant-search">Search applicants</label>
              <input id="applicant-search" type="search" placeholder="Name, vacancy or reference" value={query} onChange={event => setQuery(event.currentTarget.value)} />
            </div>
            <div>
              <label htmlFor="applicant-job-filter">Vacancy</label>
              <select id="applicant-job-filter" value={jobId} onChange={event => setJobId(event.currentTarget.value)}>
                <option value="">All vacancies</option>
                {[...vacancies].map(([id, title]) => <option key={id} value={id}>{title || 'Untitled draft'}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="applicant-status-filter">Application status</label>
              <select id="applicant-status-filter" value={status} onChange={event => setStatus(event.currentTarget.value)}>
                <option value="">All statuses</option>
                {applicationStatuses.map(item => <option key={item}>{item}</option>)}
              </select>
            </div>
            {filtering && <button type="button" className="button button-secondary compact"
              onClick={() => { setJobId(''); setStatus(''); setQuery('') }}>Clear filters</button>}
          </section>
          <p className="company-applicant-result-count" role="status">{visible.length} {visible.length === 1 ? 'application' : 'applications'}</p>
          {visible.length ? (
            <ul className="company-applicant-results" role="list">
              {visible.map(item => (
                <li className="company-panel company-applicant-row" key={item.reference}>
                  <div><h2>{item.name}</h2><p>{item.jobTitle}</p></div>
                  <dl><div><dt>Submitted</dt><dd><time dateTime={item.submittedAt}>{formatJobDate(item.submittedAt)}</time></dd></div>
                    <div><dt>Reference</dt><dd>{item.reference}</dd></div></dl>
                  <Status status={item.status} />
                  <a className="button button-secondary compact" href={applicationUrl(item.reference)}>View application <ArrowRight size={16} aria-hidden="true" /></a>
                </li>
              ))}
            </ul>
          ) : <section className="company-panel"><h2>No matching applications</h2><p>Change your search or filters to see more submissions.</p></section>}
        </>
      ) : (
        <section className="company-panel company-applicant-empty" aria-labelledby="applicants-empty-title">
          <ClipboardList size={24} aria-hidden="true" />
          <h2 id="applicants-empty-title">No applications yet</h2>
          <p>Submitted applications for your vacancies will appear here. Demo submissions are shared only in this browser.</p>
          <a className="button button-secondary compact" href={companyJobsPath}>Manage job posts</a>
        </section>
      )}
    </>
  )
}

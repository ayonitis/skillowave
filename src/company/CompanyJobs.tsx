import { BriefcaseBusiness, Plus, Search } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { CompanyAccount } from '../auth/auth-store'
import { changeCompanyJob, companyJobsStorageKey, loadCompanyJobs, saveCompanyJob } from '../recruitment/company-jobs'
import { employmentTypes, experienceLevels, formatJobDate, isClosed, workplaces, type Job } from '../recruitment/jobs'
import { loadCompanyApplications } from '../recruitment/recruitment-state'
import { useUnsavedDraft } from '../workspace/unsaved-draft'
import './company-jobs.css'

const choices = ['All statuses', 'Draft', 'Published', 'Closed', 'Expired'] as const
type Filter = (typeof choices)[number]
type JobStatus = Exclude<Filter, 'All statuses'>
type Editor = { job?: Job }
type Action = 'publish' | 'close' | 'reopen' | 'delete'

function statusOf(job: Job): JobStatus {
  if (job.lifecycle === 'draft') return 'Draft'
  if (job.lifecycle === 'closed') return 'Closed'
  return isClosed(job) ? 'Expired' : 'Published'
}

function JobEditor({ job, accountId, onCancel, onSaved }: { job?: Job; accountId: string; onCancel: () => void; onSaved: (message: string) => void }) {
  const [busy, setBusy] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [error, setError] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  useUnsavedDraft(dirty)

  useEffect(() => heading.current?.focus(), [])

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const action = (event.nativeEvent as SubmitEvent).submitter
    const publish = action instanceof HTMLButtonElement && action.value === 'publish'
    const data = new FormData(event.currentTarget)
    const field = (key: string) => String(data.get(key) ?? '')
    const entries = (key: string) => field(key).split('\n')
    setBusy(true)
    setError('')
    try {
      await saveCompanyJob({
        title: field('title'), description: field('description'), location: field('location'),
        responsibilities: entries('responsibilities'), requirements: entries('requirements'),
        requiredSkills: entries('requiredSkills'), compensation: field('compensation'), field: field('field'),
        employmentType: field('employmentType') as Job['employmentType'], workplace: field('workplace') as Job['workplace'],
        experienceLevel: field('experienceLevel') as Job['experienceLevel'], deadline: field('deadline'),
      }, { id: job?.id, updatedAt: job?.updatedAt, publish, expectedCompanyId: accountId })
      setDirty(false)
      onSaved(publish ? 'Vacancy published to the student job board.'
        : job && job.lifecycle !== 'draft' ? 'Vacancy changes saved.' : 'Draft saved.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The vacancy could not be saved.')
    } finally {
      setBusy(false)
    }
  }

  function cancel() {
    if (!dirty || window.confirm('Discard your unsaved vacancy changes?')) onCancel()
  }

  return (
    <form className="company-panel company-job-form" onSubmit={save} onChange={() => { setDirty(true); setError('') }}>
      <header>
        <h2 tabIndex={-1} ref={heading}>{job ? 'Edit vacancy' : 'Create vacancy'}</h2>
        <p>You can save an incomplete draft. Published vacancies appear to students in this browser.</p>
      </header>
      <div className="company-job-fields">
        <label className="company-job-wide">Job title<input name="title" defaultValue={job?.title} maxLength={160} /></label>
        <label className="company-job-wide">Job description<textarea name="description" defaultValue={job?.description} maxLength={4000} rows={4} /></label>
        <label className="company-job-wide">Responsibilities <small>One per line</small>
          <textarea name="responsibilities" defaultValue={job?.responsibilities.join('\n')} maxLength={8019} rows={3} />
        </label>
        <label className="company-job-wide">Requirements <small>One per line</small>
          <textarea name="requirements" defaultValue={job?.requirements?.join('\n')} maxLength={8019} rows={3} />
        </label>
        <label className="company-job-wide">Required skills <small>One per line</small>
          <textarea name="requiredSkills" defaultValue={job?.requiredSkills.join('\n')} maxLength={2019} rows={3} />
        </label>
        <label>Employment type<select name="employmentType" defaultValue={job?.employmentType}>{employmentTypes.map(item => <option key={item}>{item}</option>)}</select></label>
        <label>Workplace type<select name="workplace" defaultValue={job?.workplace}>{workplaces.map(item => <option key={item}>{item}</option>)}</select></label>
        <label>Location<input name="location" defaultValue={job?.location} maxLength={160} /></label>
        <label>Industry / field <small>Optional</small><input name="field" defaultValue={job?.field} maxLength={120} /></label>
        <label>Salary range <small>Optional</small><input name="compensation" defaultValue={job?.compensation} maxLength={160} /></label>
        <label>Experience level<select name="experienceLevel" defaultValue={job?.experienceLevel}>{experienceLevels.map(item => <option key={item}>{item}</option>)}</select></label>
        <label>Application deadline<input type="date" name="deadline" defaultValue={job?.deadline} /></label>
      </div>
      {error && <p className="company-job-error" role="alert">{error}</p>}
      <div className="company-job-actions">
        <button type="submit" className="button button-primary compact" disabled={busy}>{job && job.lifecycle !== 'draft' ? 'Save changes' : 'Save as draft'}</button>
        {(!job || job.lifecycle === 'draft') && <button type="submit" value="publish" className="button button-secondary compact" disabled={busy}>Publish job</button>}
        <button type="button" className="button button-secondary compact" disabled={busy} onClick={cancel}>Cancel</button>
      </div>
    </form>
  )
}

function applicationCounts() {
  const counts = new Map<string, { active: number; total: number }>()
  for (const app of loadCompanyApplications()) {
    const count = counts.get(app.jobId) ?? { active: 0, total: 0 }
    counts.set(app.jobId, { active: count.active + Number(app.status !== 'Withdrawn'), total: count.total + 1 })
  }
  return counts
}

export function CompanyJobs({ account }: { account: CompanyAccount }) {
  const [jobs, setJobs] = useState(loadCompanyJobs)
  const [counts, setCounts] = useState(applicationCounts)
  const [linkedJob, setLinkedJob] = useState(() => new URLSearchParams(window.location.search).get('job') ?? '')
  const [filter, setFilter] = useState<Filter>('All statuses')
  const [query, setQuery] = useState('')
  const [editor, setEditor] = useState<Editor | null>(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirmation, setConfirmation] = useState<{ job: Job; action: 'delete' | 'close' } | null>(null)
  const confirmDialog = useRef<HTMLDialogElement>(null)
  const createButton = useRef<HTMLButtonElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  function refresh() {
    setJobs(loadCompanyJobs())
    setCounts(applicationCounts())
  }

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.storageArea === localStorage) {
        if (event.key === companyJobsStorageKey || event.key === null) setJobs(loadCompanyJobs())
        setCounts(applicationCounts())
      }
    }
    window.addEventListener('storage', sync)
    window.addEventListener('pageshow', refresh)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('pageshow', refresh)
    }
  }, [])

  const owned = jobs.filter(job => job.companyId === account.id)
  const term = query.trim().toLowerCase()
  const visible = owned.filter(job => (!linkedJob || linkedJob === job.id) && (filter === 'All statuses' || statusOf(job) === filter)
    && [job.title, job.location, job.field].some(value => value.toLowerCase().includes(term)))

  function openEditor(job?: Job) {
    setNotice('')
    setError('')
    setEditor({ job })
  }

  function closeEditor() {
    setEditor(null)
    requestAnimationFrame(() => (createButton.current ?? heading.current)?.focus())
  }

  async function perform(job: Job, action: Action) {
    if (busy) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await changeCompanyJob(job, action)
      refresh()
      setNotice({
        publish: 'Vacancy published to the student job board.',
        close: 'Vacancy closed to new applications.',
        reopen: 'Vacancy reopened to applications.',
        delete: 'Draft deleted.',
      }[action])
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The vacancy could not be updated.')
      refresh()
    } finally {
      setBusy(false)
    }
  }

  function confirmAction(job: Job, action: 'delete' | 'close') {
    setConfirmation({ job, action })
    confirmDialog.current?.showModal()
  }

  return (
    <>
      <header className="company-intro company-jobs-intro">
        <div>
          <p className="company-eyebrow">Recruiter workspace</p>
          <h1 ref={heading} tabIndex={-1}>Job Posts</h1>
          <p>Create and manage the vacancies students see in this browser.</p>
        </div>
        {!editor && <button type="button" ref={createButton} className="button button-primary compact" onClick={() => openEditor()}>
          <Plus size={17} aria-hidden="true" /> Create job
        </button>}
      </header>
      {notice && <p className="company-job-notice" role="status">{notice}</p>}
      {error && <p className="company-job-error" role="alert">{error}</p>}
      {editor ? <JobEditor accountId={account.id} key={editor.job?.id ?? 'new'} job={editor.job} onCancel={closeEditor}
        onSaved={message => { refresh(); closeEditor(); setFilter('All statuses'); setQuery(''); setNotice(message) }} /> : (
        <>
          {linkedJob && <p className="company-job-notice">Showing one vacancy. <button type="button" className="company-job-reset" onClick={() => setLinkedJob('')}>Show all job posts</button></p>}
          <section className="company-panel company-job-filter" aria-label="Find company vacancies">
            <label>Search job posts
              <span className="company-job-search"><Search size={17} aria-hidden="true" />
                <input type="search" value={query} placeholder="Title, location, or field" onChange={event => setQuery(event.currentTarget.value)} />
              </span>
            </label>
            <label>Vacancy status<select value={filter} onChange={event => setFilter(event.currentTarget.value as Filter)}>
              {choices.map(item => <option key={item}>{item}</option>)}
            </select></label>
          </section>
          {!visible.length ? (
            <section className="company-panel company-job-empty">
              <BriefcaseBusiness size={24} aria-hidden="true" />
              <h2>{owned.length ? 'No matching vacancies' : 'No job posts yet'}</h2>
              <p>{owned.length ? 'Try a different query or status to find the vacancy you want.' : 'Create a vacancy or save a draft to start your hiring workflow.'}</p>
              {owned.length ? <button type="button" className="button button-secondary compact" onClick={() => { setQuery(''); setFilter('All statuses'); setLinkedJob('') }}>Clear filters</button>
                : <button type="button" className="button button-secondary compact" onClick={() => openEditor()}>Create first job</button>}
            </section>
          ) : (
            <ul className="company-job-list" role="list">
              {visible.map(job => {
                const status = statusOf(job)
                const count = counts.get(job.id)
                return (
                  <li key={job.id} className="company-panel company-job-row">
                    <div className="company-job-overview">
                      <h2>{job.title || 'Untitled vacancy'}</h2>
                      <span className="company-job-status" data-status={status}>{status}</span>
                    </div>
                    <p>{job.employmentType} · {job.workplace}{job.location && ' · ' + job.location}</p>
                    <div className="company-job-facts">
                      <span>{job.deadline ? <>Deadline <time dateTime={job.deadline}>{formatJobDate(job.deadline)}</time></> : 'No deadline set'}</span>
                      {status === 'Draft' ? <span>0 applications</span> : <a href={import.meta.env.BASE_URL + 'company/applicants?job=' + encodeURIComponent(job.id)}>
                        {count?.total ?? 0} {count?.total === 1 ? 'application' : 'applications'}
                        {!!count && count.active !== count.total && ' · ' + count.active + ' active'}
                      </a>}
                    </div>
                    <div className="company-job-actions">
                      <button type="button" className="button button-secondary compact" onClick={() => openEditor(job)}>Edit job</button>
                      {status === 'Draft' && <button type="button" className="button button-primary compact" disabled={busy} onClick={() => void perform(job, 'publish')}>Publish job</button>}
                      {job.lifecycle === 'published' && <button type="button" className="button button-secondary compact" disabled={busy} onClick={() => confirmAction(job, 'close')}>Close job</button>}
                      {status === 'Closed' && <button type="button" className="button button-secondary compact" disabled={busy} onClick={() => void perform(job, 'reopen')}>Reopen job</button>}
                      {status === 'Draft' && <button type="button" className="button button-secondary compact" disabled={busy} onClick={() => confirmAction(job, 'delete')}>Delete draft</button>}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </>
      )}
      <dialog ref={confirmDialog} className="company-panel company-job-dialog" aria-labelledby="company-job-confirm-heading" onClose={() => setConfirmation(null)}>
        {confirmation && (
          <>
            <h2 id="company-job-confirm-heading">{confirmation.action === 'delete' ? 'Delete draft?' : 'Close vacancy?'}</h2>
            <p>{confirmation.action === 'delete' ? 'This draft will be removed from your company’s job posts.' : 'Students will be unable to submit new applications. Existing applications will stay available.'}</p>
            <form method="dialog" className="company-job-actions">
              <button className="button button-secondary compact" autoFocus>Cancel</button>
              <button type="button" className="button button-primary compact" onClick={() => {
                confirmDialog.current?.close()
                void perform(confirmation.job, confirmation.action)
              }}>{confirmation.action === 'delete' ? 'Delete draft' : 'Close job'}</button>
            </form>
          </>
        )}
      </dialog>
    </>
  )
}

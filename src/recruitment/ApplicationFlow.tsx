import { useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, LockKeyhole } from 'lucide-react'
import type { StudentAccount } from '../auth/auth-store'
import { loadPassport } from '../passport/passport-storage'
import { useUnsavedDraft } from '../workspace/unsaved-draft'
import { ApplicationStatus } from './Applications'
import { applicationMaterialGroups, PacketPreview } from './ApplicationMaterials'
import { applicationsPath, formatJobDate, isClosed, jobsPath, type Job, type JobCompany } from './jobs'
import { loadApplications, loadDrafts, saveDraft, submitApplication, type ApplicationDraft, type ApplicationPacket } from './recruitment-state'
import './applications.css'

const steps = ['Student information', 'Materials to share', 'Motivation and questions', 'Review and submit']

export function ApplicationFlow({ job, company, account }: { job: Job; company: JobCompany; account: StudentAccount }) {
  const [passport] = useState(loadPassport)
  const [draft, setDraft] = useState<ApplicationDraft>(() => loadDrafts()[job.id] ?? {
    step: 0, name: passport.profile.name || account.name, email: passport.profile.email || account.email,
    selected: [], motivation: '', answers: {},
  })
  const [existing, setExisting] = useState(() => loadApplications().find(app => app.jobId === job.id))
  const [submittedNow, setSubmittedNow] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const [error, setError] = useState('')
  const [unsaved, setUnsaved] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const draftRevision = useRef(0)
  useUnsavedDraft(unsaved)

  const vacancyPath = jobsPath + '/' + job.id
  const groups = applicationMaterialGroups(account, passport, draft.email)
  const materials = groups.flatMap(group => group.materials).filter(item => draft.selected.includes(item.id))
  const packet: ApplicationPacket = {
    name: draft.name.trim(), materials, motivation: draft.motivation.trim(),
    answers: job.screeningQuestions.map(item => ({ question: item.prompt, answer: draft.answers[item.id]?.trim() ?? '' })),
  }

  async function update(next: ApplicationDraft) {
    const revision = ++draftRevision.current
    setDraft(next)
    setConfirmed(false)
    setUnsaved(true)
    try {
      await saveDraft(job.id, next, account.id)
      if (revision !== draftRevision.current) return
      setUnsaved(false)
      setError('')
    } catch (cause) {
      if (revision === draftRevision.current) setError(cause instanceof Error ? cause.message : 'Your draft could not be saved.')
    }
  }

  function changeStep(step: number) {
    update({ ...draft, step })
    requestAnimationFrame(() => heading.current?.focus())
  }

  async function advance(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    if (draft.step === 0 && !packet.name) {
      setError('Enter the name you want included in this application.')
      return
    }
    if (draft.step === 2 && job.screeningQuestions.some(item => item.required && !draft.answers[item.id]?.trim())) {
      setError('Answer each required screening question.')
      return
    }
    if (draft.step < 3) {
      changeStep(draft.step + 1)
      return
    }
    if (!confirmed || !packet.name || job.screeningQuestions.some(item => item.required && !draft.answers[item.id]?.trim())) {
      setError('Complete the required applicant information and confirm the sharing preview before submitting.')
      return
    }
    try {
      setSubmitting(true)
      setExisting(await submitApplication(job, packet, account.id))
      setSubmittedNow(true)
      setUnsaved(false)
      setError('')
      requestAnimationFrame(() => heading.current?.focus())
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Your demo application could not be submitted.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="sw-recruitment-application">
      <a className="sw-application-back" href={vacancyPath}><ArrowLeft size={16} aria-hidden="true" /> Back to vacancy</a>
      {existing ? (
        <section className="sw-application-card sw-application-success">
          <CheckCircle2 size={28} aria-hidden="true" />
          <div>
            <p className="sw-application-kicker">Demo recruitment</p>
            <h1 ref={heading} tabIndex={-1}>{submittedNow ? 'Application submitted' : 'Application already submitted'}</h1>
            <p>{existing.jobTitle} · {existing.companyName}</p>
          </div>
          <dl>
            <div><dt>Reference</dt><dd>{existing.reference}</dd></div>
            <div><dt>Submitted on</dt><dd>{formatJobDate(existing.submittedAt)}</dd></div>
            <div><dt>Status</dt><dd><ApplicationStatus status={existing.status} /></dd></div>
          </dl>
          <p>{job.source === 'company'
            ? 'Your application is available to the owning company account in this browser. No data is sent externally.'
            : 'Your demo application is saved in this browser. It has not been transmitted to a real employer.'}</p>
          <div className="sw-application-actions">
            <a className="button button-primary compact" href={applicationsPath}>My Applications</a>
            <a className="button button-secondary compact" href={applicationsPath + '/' + existing.reference}>View application</a>
          </div>
        </section>
      ) : isClosed(job) ? (
        <section className="sw-application-card">
          <h1>Applications are closed</h1>
          <p>{job.title} at {company.name} is no longer accepting applications.</p>
          <a className="button button-primary compact" href={jobsPath}>Browse jobs</a>
        </section>
      ) : (
        <>
          <header className="sw-application-heading">
            <p className="sw-application-kicker">Demo recruitment · Application</p>
            <h1>{job.title}</h1>
            <p>{company.name} · {job.location}</p>
          </header>
          <ol className="sw-application-steps" aria-label="Application progress">
            {steps.map((label, index) => (
              <li key={label} aria-current={index === draft.step ? 'step' : undefined} data-completed={index < draft.step ? '' : undefined}>
                <span aria-hidden="true">{index + 1}</span>{label}
              </li>
            ))}
          </ol>
          <form className="sw-application-card" onSubmit={advance}>
            <header>
              <p className="sw-application-kicker">Step {draft.step + 1} of {steps.length}</p>
              <h2 tabIndex={-1} ref={heading}>{steps[draft.step]}</h2>
            </header>
            {draft.step === 0 && (
              <>
                <p>Confirm the name used on this application. Changes here apply only to this draft.</p>
                <label className="sw-application-field">Applicant name
                  <input name="applicant-name" autoComplete="name" required maxLength={120} value={draft.name}
                    onChange={event => update({ ...draft, name: event.currentTarget.value })} />
                </label>
                <label className="sw-application-field">Contact email (optional)
                  <input name="contact-email" type="email" autoComplete="email" maxLength={254} value={draft.email}
                    onChange={event => update({ ...draft, email: event.currentTarget.value })} aria-describedby="sw-contact-note" />
                </label>
                <p className="sw-application-note" id="sw-contact-note">Your email is included only if you select it in the next step.</p>
              </>
            )}
            {draft.step === 1 && (
              <>
                <p className="sw-application-privacy"><LockKeyhole size={18} aria-hidden="true" /> These selections apply only to this vacancy. Your Career Passport’s public visibility stays separate.</p>
                {groups.map(group => (
                  <fieldset key={group.label} className="sw-material-options">
                    <legend>{group.label}</legend>
                    {group.materials.length ? group.materials.map(item => (
                      <label key={item.id} className="sw-application-check">
                        <input type="checkbox" checked={draft.selected.includes(item.id)} onChange={event => {
                          const selected = event.currentTarget.checked ? [...draft.selected, item.id] : draft.selected.filter(id => id !== item.id)
                          update({ ...draft, selected })
                        }} />
                        <span>{item.label}{item.id === 'cv' && <small>{item.details[0].value}</small>}</span>
                      </label>
                    )) : <p className="sw-application-note">No items available in this section.</p>}
                  </fieldset>
                ))}
                <p className="sw-application-note">For archive or screenshot evidence, the demo includes only filenames. No files are uploaded.</p>
              </>
            )}
            {draft.step === 2 && (
              <>
                <label className="sw-application-field">Motivation statement (optional)
                  <textarea name="motivation" rows={5} maxLength={3000} value={draft.motivation}
                    onChange={event => update({ ...draft, motivation: event.currentTarget.value })} />
                </label>
                {job.screeningQuestions.map(item => (
                  <label key={item.id} className="sw-application-field">{item.prompt} {item.required ? '(required)' : '(optional)'}
                    <textarea name={item.id} rows={3} maxLength={2000} required={item.required} value={draft.answers[item.id] ?? ''}
                      onChange={event => update({ ...draft, answers: { ...draft.answers, [item.id]: event.currentTarget.value } })} />
                  </label>
                ))}
              </>
            )}
            {draft.step === 3 && (
              <>
                <p>Review the information included in the demo application for <strong>{job.title}</strong> at <strong>{company.name}</strong>.</p>
                <PacketPreview packet={packet} />
                <label className="sw-application-check sw-application-privacy">
                  <input type="checkbox" required checked={confirmed} onChange={event => setConfirmed(event.currentTarget.checked)} />
                  <span>I confirm that only the applicant name, selected materials, and responses shown above are included in this demo application. {job.source === 'company' ? 'The owning company account can review this snapshot within this browser.' : 'This fictional employer does not receive the snapshot.'}</span>
                </label>
              </>
            )}
            {error && <p className="sw-application-error" role="alert">{error}</p>}
            <div className="sw-application-actions">
              {draft.step > 0 && <button className="button button-secondary compact" type="button" onClick={() => changeStep(draft.step - 1)}>Previous step</button>}
              <button className="button button-primary compact" type="submit" disabled={submitting}>
                {submitting ? 'Submitting…' : draft.step === 3 ? 'Submit demo application' : 'Continue'}
                {draft.step !== 3 && <ArrowRight size={16} aria-hidden="true" />}
              </button>
            </div>
            <p className="sw-application-note">{unsaved ? error ? 'Draft changes are currently unsaved.' : 'Saving draft…' : 'Draft changes save in this browser as you go.'}</p>
          </form>
        </>
      )}
    </div>
  )
}

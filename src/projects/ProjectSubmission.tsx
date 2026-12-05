import { useUnsavedDraft } from '../workspace/unsaved-draft'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import type { ProjectSubmissionRecord } from './project-state'
import './project-submission.css'

type SubmissionDraft = Omit<ProjectSubmissionRecord, 'id' | 'submittedAt'>
type SubmissionProps = {
  projectTitle: string
  onConfirm: (record: SubmissionDraft) => Promise<void>
  onCancel: () => void
}

function webAddress(value: string) {
  try {
    const address = new URL(value)
    if (!['https:', 'http:'].includes(address.protocol) || address.username || address.password) return null
    return address
  } catch {
    return null
  }
}

const zipTypes = ['', 'application/zip', 'application/x-zip', 'application/x-zip-compressed', 'application/octet-stream']
const imageTypes = ['', 'image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif']
const megabyte = 1024 * 1024

function SubmissionReview({ draft }: { draft: SubmissionDraft }) {
  const items = [
    ['GitHub repository', draft.github],
    ['Repository description', draft.githubDescription],
    ['ZIP file', draft.zip],
    ['Screenshots', draft.screenshots.join('\n')],
    ['Demo video URL', draft.video],
    ['Written explanation', draft.written],
  ].filter(([, value]) => value)

  return (
    <div className="project-submission-review">
      <dl>
        {items.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
    </div>
  )
}

export function ProjectSubmission({ projectTitle, onConfirm, onCancel }: SubmissionProps) {
  const id = useId()
  const heading = useRef<HTMLHeadingElement>(null)
  const [zipName, setZipName] = useState('')
  const [imageNames, setImageNames] = useState<string[]>([])
  const [error, setError] = useState('')
  const [dirty, setDirty] = useState(false)
  useUnsavedDraft(dirty)
  const [saving, setSaving] = useState(false)
  const [review, setReview] = useState<SubmissionDraft | null>(null)

  useEffect(() => {
    heading.current?.focus()
  }, [review])

  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const currentForm = event.currentTarget
    const values = new FormData(currentForm)
    const text = (name: string) => String(values.get(name) ?? '').trim()
    const github = text('github')
    const githubDescription = text('githubDescription')
    const video = text('video')
    const written = text('written')
    const zip = (currentForm.elements.namedItem('zip') as HTMLInputElement).files?.[0]
    const screenshots = Array.from((currentForm.elements.namedItem('screenshots') as HTMLInputElement).files ?? [])
    function showError(message: string, field: string) {
      setError(message)
      const input = currentForm.elements.namedItem(field)
      if (input instanceof HTMLElement) input.focus()
    }

    if (github) {
      const address = webAddress(github)
      if (!address || address.protocol !== 'https:' || address.hostname !== 'github.com' || address.port
        || address.search || address.hash || !/^\/[\w.-]+\/[\w.-]+\/?$/.test(address.pathname)) {
        showError('Enter an HTTPS GitHub repository URL in the form github.com/owner/repository.', 'github')
        return
      }
    } else if (githubDescription) {
      showError('Add a GitHub repository URL to go with its description.', 'github')
      return
    }
    if (zip && (!/\.zip$/i.test(zip.name) || !zipTypes.includes(zip.type) || zip.size < 1 || zip.size > 25 * megabyte)) {
      showError('Choose a nonempty ZIP archive up to 25 MB.', 'zip')
      return
    }
    if (screenshots.length > 6 || screenshots.some(file =>
      !/\.(png|jpe?g|webp|gif|avif)$/i.test(file.name) || !imageTypes.includes(file.type) || file.size < 1 || file.size > 10 * megabyte)) {
      showError('Choose up to six nonempty PNG, JPEG, WebP, GIF, or AVIF screenshots up to 10 MB each.', 'screenshots')
      return
    }
    if (video && !webAddress(video)) {
      showError('Enter a valid video URL beginning with https:// or http://.', 'video')
      return
    }
    if (!github && !zip && !screenshots.length && !video && !written) {
      showError('Add at least one link, file, screenshot, or written explanation before reviewing.', 'written')
      return
    }

    setError('')
    setReview({ github, githubDescription, zip: zip?.name ?? '', screenshots: screenshots.map(file => file.name), video, written })
  }

  return (
    <section className="project-submission" aria-labelledby={id + '-title'}>
      <header className="project-submission-header">
        <p className="project-submission-step">Step {review ? '2' : '1'} of 2</p>
        <h1 ref={heading} tabIndex={-1} id={id + '-title'}>{review ? 'Review your submission' : 'Submit project'}</h1>
        <p>{projectTitle}. This demo saves written evidence, links, and selected filenames in this browser. File contents stay on your device and are never uploaded.</p>
      </header>

      <form className="project-submission-form" onSubmit={prepare} onChange={() => setDirty(true)} hidden={review !== null} noValidate>
        <fieldset>
          <legend>Links and files</legend>
          <div className="project-submission-fields">
            <div className="project-submission-field">
              <label htmlFor={id + '-repo'}>GitHub repository URL</label>
              <input id={id + '-repo'} name="github" type="url" placeholder="https://github.com/owner/repository" maxLength={1000} autoComplete="off" />
            </div>
            <div className="project-submission-field">
              <label htmlFor={id + '-repo-description'}>Repository description <small>(optional)</small></label>
              <textarea id={id + '-repo-description'} name="githubDescription" rows={2} maxLength={500} />
            </div>
            <div className="project-submission-field">
              <label htmlFor={id + '-zip'}>ZIP file</label>
              <input id={id + '-zip'} name="zip" type="file" accept=".zip,application/zip" aria-describedby={id + '-zip-help'}
                onChange={event => setZipName(event.target.files?.[0]?.name ?? '')} />
              <small id={id + '-zip-help'}>One ZIP archive, up to 25 MB.</small>
              {zipName && <output htmlFor={id + '-zip'}>{zipName}</output>}
            </div>
            <div className="project-submission-field">
              <label htmlFor={id + '-screenshots'}>Screenshots</label>
              <input id={id + '-screenshots'} name="screenshots" type="file" multiple
                accept=".png,.jpg,.jpeg,.webp,.gif,.avif" aria-describedby={id + '-image-help'}
                onChange={event => setImageNames(Array.from(event.target.files ?? [], file => file.name))} />
              <small id={id + '-image-help'}>Up to six images, each up to 10 MB.</small>
              {imageNames.length > 0 && <output htmlFor={id + '-screenshots'}>{imageNames.join(', ')}</output>}
            </div>
            <div className="project-submission-field">
              <label htmlFor={id + '-video'}>Demo video URL</label>
              <input id={id + '-video'} name="video" type="url" maxLength={1000} autoComplete="off" />
            </div>
          </div>
        </fieldset>

        <fieldset>
          <legend>Reflection</legend>
          <div className="project-submission-fields">
            <div className="project-submission-field">
              <label htmlFor={id + '-written'}>Written explanation</label>
              <textarea id={id + '-written'} name="written" rows={5} maxLength={4000} aria-describedby={id + '-written-help'} />
              <small id={id + '-written-help'}>Describe what you built, how you approached it, the concepts you applied, where you got stuck, and what you would improve.</small>
            </div>
          </div>
        </fieldset>

        {error && <p className="project-submission-error" role="alert">{error}</p>}
        <div className="project-submission-actions">
          <button type="submit" className="button button-primary compact">Review submission</button>
          <button type="button" className="button button-secondary compact" onClick={onCancel}>Cancel submission</button>
        </div>
      </form>

      {review && (
        <>
          <SubmissionReview draft={review} />
          <div className="project-submission-actions">
            <button type="button" className="button button-primary compact" disabled={saving} onClick={async () => {
              setSaving(true)
              try { await onConfirm(review) } finally { setSaving(false) }
            }}>{saving ? 'Saving…' : 'Confirm submission'}</button>
            <button type="button" className="button button-secondary compact" onClick={() => setReview(null)}>Edit submission</button>
            <button type="button" className="button button-secondary compact" onClick={onCancel}>Cancel submission</button>
          </div>
        </>
      )}
    </section>
  )
}

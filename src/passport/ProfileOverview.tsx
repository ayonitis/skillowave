import { useUnsavedDraft } from '../workspace/unsaved-draft'
import { useState, type FormEvent } from 'react'
import { profileCompletion, safeWebAddress, type Profile } from './passport-data'

const fields = [
  ['name', 'Full name'], ['institution', 'Institution'], ['department', 'Department'], ['semester', 'Current semester'],
  ['career', 'Career interest'], ['email', 'Contact email'], ['website', 'Portfolio website'],
] as const

export function ProfileOverview({ profile, onSave, editing, onEditing, counts }: {
  profile: Profile; onSave: (profile: Profile) => void; editing: boolean; onEditing: (editing: boolean) => void;
  counts: { completed: number; demonstrated: number; achievements: number; submissions: number; milestones: number }
}) {
  const [error, setError] = useState('')
  const [dirty, setDirty] = useState(false)
  useUnsavedDraft(editing && dirty)
  const completion = profileCompletion(profile)
  const initials = profile.name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    const get = (name: keyof Profile) => String(values.get(name) ?? '').trim()
    const website = get('website')
    const name = get('name')
    if (!name || (website && !safeWebAddress(website))) {
      setError(name ? 'Enter a website URL that begins with http:// or https://.' : 'Enter your full name.')
      return
    }
    onSave({ name, website, email: get('email'), intro: get('intro'), institution: get('institution'), department: get('department'), semester: get('semester'), career: get('career') })
    setDirty(false)
    onEditing(false)
    setError('')
  }

  return (
    <div className="passport-overview">
      <section className="passport-identity" aria-labelledby="passport-identity-title">
        <span className="passport-monogram" aria-hidden="true">{initials}</span>
        <div>
          <p className="passport-overline">Professional profile · Demo workspace</p>
          <h2 id="passport-identity-title">{profile.name}</h2>
          <p>{[profile.department, profile.institution, profile.semester].filter(Boolean).join(' · ')}</p>
          {profile.career && <p><strong>Career interest:</strong> {profile.career}</p>}
          {profile.intro && <p className="passport-introduction">{profile.intro}</p>}
          <p className="passport-completion">{completion.complete} of {completion.total} profile fields complete</p>
        </div>
        {!editing && <button type="button" className="button button-secondary compact" onClick={() => onEditing(true)}>Edit profile</button>}
      </section>
      {editing && (
        <form className="passport-form" onSubmit={save} onChange={() => setDirty(true)} aria-label="Edit professional profile">
          <div className="passport-form-fields">
            {fields.map(([name, label]) => (
              <label key={name}>{label}
                <input autoFocus={name === 'name'} name={name} type={name === 'email' ? 'email' : name === 'website' ? 'url' : 'text'}
                  defaultValue={profile[name]} maxLength={name === 'website' ? 500 : 120} required={name === 'name'} />
              </label>
            ))}
            <label className="passport-intro-field">Professional introduction
              <textarea name="intro" rows={4} maxLength={650} defaultValue={profile.intro} />
            </label>
          </div>
          {error && <p role="alert">{error}</p>}
          <div className="passport-actions">
            <button type="submit" className="button button-primary compact">Save profile</button>
            <button type="button" className="button button-secondary compact" onClick={() => { setError(''); setDirty(false); onEditing(false) }}>Cancel edit</button>
          </div>
        </form>
      )}
      <section className="passport-summary" aria-labelledby="passport-summary-title">
        <h2 id="passport-summary-title">Evidence summary</h2>
        <p>Project and learning activity from this demo workspace.</p>
        <dl>
          <div><dt>Completed projects</dt><dd>{counts.completed}</dd></div>
          <div><dt>Demonstrated skills</dt><dd>{counts.demonstrated}</dd></div>
          <div><dt>Certifications and achievements</dt><dd>{counts.achievements}</dd></div>
          <div><dt>Project submissions</dt><dd>{counts.submissions}</dd></div>
          <div><dt>Learning milestones</dt><dd>{counts.milestones}</dd></div>
        </dl>
      </section>
    </div>
  )
}

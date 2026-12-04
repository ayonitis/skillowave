import { Clipboard, Eye, Link2, LockKeyhole } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { sampleReviewerNote } from '../projects/project-evaluation'
import type { Achievement, EvidenceProject, PassportSkill, Profile, Sharing } from './passport-data'
import { shareSections } from './passport-data'
import { publicEvidenceMethods, sharedItems } from './shared-passport'
import './passport-sharing.css'

type ShareSection = (typeof shareSections)[number]
type ContactField = Sharing['contactFields'][number]

const labels: Record<ShareSection, string> = {
  profile: 'Professional introduction',
  skills: 'Demonstrated skills',
  projects: 'Completed projects',
  achievements: 'Certifications and achievements',
  contact: 'Contact information',
}
const contactLabels: Record<ContactField, string> = { email: 'Email address', website: 'Website' }
const contactFields = ['email', 'website'] as const

function select<T>(items: T[], item: T, checked: boolean) {
  if (checked) return items.includes(item) ? items : [...items, item]
  return items.filter(value => value !== item)
}

function Choice({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return <label className="passport-share-choice"><input type="checkbox" checked={checked} onChange={event => onChange(event.currentTarget.checked)} /> <span>{label}</span></label>
}

function PreviewSection({ heading, items }: { heading: string; items: ReactNode[] }) {
  if (!items.length) return null
  return (
    <section className="passport-employer-section">
      <h3>{heading}</h3>
      <ul role="list">{items}</ul>
    </section>
  )
}

function previewEvidence({ project, progress }: EvidenceProject) {
  const methods = publicEvidenceMethods({ project, progress })
  return (
    <li key={project.id} className="passport-employer-item">
      <strong>{project.title}</strong>
      <p>{project.description}</p>
      <p>Completed{progress.completedAt ? ' · ' + new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(progress.completedAt)) : ''}</p>
      {methods.length > 0 && <p>Supporting evidence: {methods.join(', ')}</p>}
      <p>Sample feedback: {sampleReviewerNote(project.id)}</p>
    </li>
  )
}

function EmployerPreview({ profile, skills, projects, achievements, sharing }: {
  profile: Profile
  skills: PassportSkill[]
  projects: EvidenceProject[]
  achievements: Achievement[]
  sharing: Sharing
}) {
  if (!sharing.enabled) {
    return (
      <div className="passport-employer-content">
        <div>
          <h2>Private profile</h2>
          <p>Sharing is off. The employer preview can’t show any of your information.</p>
        </div>
      </div>
    )
  }

  const { identity, skills: shownSkills, projects: shownProjects, achievements: shownAchievements, contact: shownContact } = sharedItems({ profile, skills, projects, achievements, sharing })
  const hasContent = identity || shownSkills.length || shownProjects.length || shownAchievements.length || shownContact.length

  return (
    <div className="passport-employer-content">
      <div>
        <h2>{identity ? profile.name || 'Career Passport' : 'Career Passport'}</h2>
        {identity && (
          <>
            {profile.career && <p>{profile.career}</p>}
            {profile.intro && <p>{profile.intro}</p>}
          </>
        )}
        {!hasContent && <p>No information has been selected for sharing.</p>}
      </div>
      <PreviewSection heading="Demonstrated skills" items={shownSkills.map(skill => (
        <li key={skill.id}>{skill.name}</li>
      ))} />
      <PreviewSection heading="Completed projects" items={shownProjects.map(previewEvidence)} />
      <PreviewSection heading="Certifications and achievements" items={shownAchievements.map(item => (
        <li key={item.id} className="passport-employer-item">
          <strong>{item.title}</strong>
          <p>{item.issuer} · Student-added</p>
          {item.date && <p><time dateTime={item.date}>{item.date}</time></p>}
          {item.description && <p>{item.description}</p>}
        </li>
      ))} />
      <PreviewSection heading="Contact information" items={shownContact.map(field => (
        <li key={field} className="passport-employer-item">
          <strong>{contactLabels[field]}</strong>
          <p className="passport-employer-contact">{profile[field]}</p>
        </li>
      ))} />
    </div>
  )
}

export function PassportSharing({ profile, skills, projects, achievements, sharing, onChange }: {
  profile: Profile
  skills: PassportSkill[]
  projects: EvidenceProject[]
  achievements: Achievement[]
  sharing: Sharing
  onChange: (sharing: Sharing) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const reference = useRef<HTMLInputElement>(null)
  const [notice, setNotice] = useState('')
  const demonstrated = skills.filter(skill => skill.status === 'Demonstrated' && skill.evidence.length > 0)
  const completed = projects.filter(item => item.progress.status === 'Completed')
  const link = 'skillowave-demo:passport/' + sharing.token
  const choices: Record<ShareSection, ReactNode> = {
    profile: <p>Includes your name, career interest, and professional introduction.</p>,
    skills: demonstrated.length ? demonstrated.map(item =>
      <Choice key={item.id} label={item.name} checked={sharing.skillIds.includes(item.id)}
        onChange={checked => onChange({ ...sharing, skillIds: select(sharing.skillIds, item.id, checked) })} />) : <p>No demonstrated skills are available yet.</p>,
    projects: completed.length ? completed.map(({ project }) =>
      <Choice key={project.id} label={project.title} checked={sharing.projectIds.includes(project.id)}
        onChange={checked => onChange({ ...sharing, projectIds: select(sharing.projectIds, project.id, checked) })} />) : <p>No completed projects are available yet.</p>,
    achievements: achievements.length ? achievements.map(item =>
      <Choice key={item.id} label={item.title} checked={sharing.achievementIds.includes(item.id)}
        onChange={checked => onChange({ ...sharing, achievementIds: select(sharing.achievementIds, item.id, checked) })} />) : <p>No achievements have been added.</p>,
    contact: contactFields.some(field => profile[field].trim()) ? contactFields.filter(field => profile[field].trim()).map(field =>
      <Choice key={field} label={contactLabels[field]} checked={sharing.contactFields.includes(field)}
        onChange={checked => onChange({ ...sharing, contactFields: select(sharing.contactFields, field, checked) })} />) : <p>Add an email address or website in your profile first.</p>,
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link)
      setNotice('Simulated link copied.')
    } catch {
      reference.current?.focus()
      reference.current?.select()
      setNotice('Select Copy from your browser or press Ctrl+C or Command+C.')
    }
  }

  function toggleSharing() {
    const enabled = !sharing.enabled
    onChange({ ...sharing, enabled, discoverable: enabled && sharing.discoverable })
    setNotice(enabled ? 'Local sharing enabled.' : 'Sharing disabled. Your selections have been kept.')
  }

  function revokeSharing() {
    onChange({ ...sharing, enabled: false, discoverable: false, token: '' })
    setNotice('Simulated link revoked. Your selections have been kept.')
  }

  return (
    <section className="passport-sharing" aria-labelledby="passport-sharing-heading">
      <div className="passport-sharing-head">
        <div>
          <h2 id="passport-sharing-heading">Sharing &amp; privacy</h2>
          <p>Your Career Passport is private by default. Choose which details to show in a local employer preview.</p>
        </div>
        <span className="passport-share-state"><LockKeyhole size={15} aria-hidden="true" /> {sharing.enabled ? 'Local sharing on' : 'Private'}</span>
        <div className="passport-share-actions">
          <button type="button" className="button button-primary compact" onClick={toggleSharing}>{sharing.enabled ? 'Disable sharing' : 'Enable sharing'}</button>
          <button type="button" className="button button-secondary compact" onClick={() => dialog.current?.showModal()}>
            <Eye size={16} aria-hidden="true" /> Preview employer profile
          </button>
        </div>
      </div>
      <section className="passport-sharing-settings" aria-labelledby="passport-discovery-heading">
        <h3 id="passport-discovery-heading">Talent Discovery</h3>
        <p>Opt in to list your selected sections in the local Industry Hub preview. Disabling or revoking sharing removes your profile from the results. No information is published.</p>
        <label className="passport-share-choice">
          <input type="checkbox" disabled={!sharing.enabled} checked={sharing.enabled && sharing.discoverable}
            onChange={event => onChange({ ...sharing, discoverable: event.currentTarget.checked })} />
          <span>Include my shared Passport in Talent Discovery</span>
        </label>
      </section>
      <section className="passport-sharing-settings" aria-labelledby="passport-visibility-heading">
        <h3 id="passport-visibility-heading">Portfolio visibility</h3>
        <p>Enable a section, then select the individual items you want to include. You can make changes while sharing is off.</p>
        <div className="passport-share-groups">
          {shareSections.map(section => (
            <div key={section} className="passport-share-group">
              <Choice label={labels[section]} checked={sharing.sections[section]}
                onChange={checked => onChange({ ...sharing, sections: { ...sharing.sections, [section]: checked } })} />
              {sharing.sections[section] && <div className="passport-share-options">{choices[section]}</div>}
            </div>
          ))}
        </div>
      </section>
      <section className="passport-sharing-reference" aria-labelledby="passport-reference-heading">
        <div>
          <h3 id="passport-reference-heading">Simulated share link</h3>
          <p>This link tests the sharing flow in this browser. It can’t open a public profile or grant anyone access.</p>
        </div>
        {sharing.enabled && sharing.token && (
          <label className="passport-share-code">Simulated link<input ref={reference} value={link} readOnly spellCheck={false} /></label>
        )}
        <div className="passport-share-actions">
          {!sharing.token && (
            <button type="button" className="button button-secondary compact" disabled={!sharing.enabled} onClick={() => {
              onChange({ ...sharing, token: crypto.randomUUID() })
              setNotice('Simulated link generated.')
            }}><Link2 size={16} aria-hidden="true" /> Generate simulated link</button>
          )}
          {sharing.enabled && sharing.token && (
            <button type="button" className="button button-secondary compact" onClick={copyLink}><Clipboard size={16} aria-hidden="true" /> Copy simulated link</button>
          )}
          {sharing.token && (
            <button type="button" className="button button-secondary compact" onClick={revokeSharing}>Revoke sharing</button>
          )}
        </div>
        <p className="passport-share-notice" role="status">{notice}</p>
      </section>

      <dialog ref={dialog} className="passport-employer" aria-label="Employer profile preview">
        <div className="passport-employer-bar">
          <p>Employer preview · Local demo</p>
          <form method="dialog"><button className="button button-secondary compact" autoFocus>Back to privacy settings</button></form>
        </div>
        <EmployerPreview profile={profile} skills={demonstrated} projects={completed} achievements={achievements} sharing={sharing} />
      </dialog>
    </section>
  )
}

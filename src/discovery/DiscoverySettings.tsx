import { useEffect, useRef, useState } from 'react'
import { Check, Eye, LockKeyhole, ShieldCheck, X } from 'lucide-react'
import type { Passport } from '../passport/passport-data'
import type { ProjectActivity } from '../projects/project-state'
import { useUnsavedDraft } from '../workspace/unsaved-draft'
import {
  discoveryOptions, isDiscoveryStorageKey, loadDiscoveryPreferences, loadOwnDiscoveryProfile, previewDiscovery, saveDiscoveryPreferences,
  type DiscoveryPreferences, type DiscoveryProfile,
} from './discovery-store'
import './student-discovery.css'

const identityOptions = [
  { key: 'name', label: 'Professional name' },
  { key: 'education', label: 'Education and institution' },
  { key: 'career', label: 'Career interests' },
  { key: 'overview', label: 'Professional overview' },
] as const

function hasVisibleContent(profile: DiscoveryProfile) {
  return !!(profile.name || profile.education || profile.career || profile.overview
    || profile.skills.length || profile.projects.length || profile.achievements.length)
}

function RecruiterPreview({ profile }: { profile: DiscoveryProfile }) {
  return (
    <div className="student-discovery-preview-content">
      {!hasVisibleContent(profile) ? (
        <p>Choose profile information to see what a recruiter would be able to view.</p>
      ) : (
        <>
          <header>
            <h3>{profile.name || 'Skillowave student'}</h3>
            {profile.education && <p>{profile.education}</p>}
            {profile.career && <p>Career interests · {profile.career}</p>}
          </header>
          {profile.overview && <section><h4>Professional overview</h4><p>{profile.overview}</p></section>}
          {!!profile.skills.length && (
            <section>
              <h4>Skills</h4>
              <ul role="list" className="student-discovery-preview-list">
                {profile.skills.map(skill => (
                  <li key={skill.id}>
                    <strong>{skill.name}</strong> · {skill.kind}
                    {!!skill.evidence.length && <p>Evidence · {skill.evidence.join(', ')}</p>}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {!!profile.projects.length && (
            <section>
              <h4>Selected projects</h4>
              <ul role="list" className="student-discovery-preview-list">
                {profile.projects.map(project => (
                  <li key={project.id}>
                    <strong>{project.title}</strong>{project.sample && ' · Sample project'}
                    <p>{project.description}</p>
                    {project.feedback && <p>Evaluation feedback · {project.feedback}</p>}
                    {!!project.links.length && <ul role="list" className="student-discovery-links">
                      {project.links.map(link => <li key={link.url + link.label}><a href={link.url} target="_blank" rel="noreferrer">{link.label}</a></li>)}
                    </ul>}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {!!profile.achievements.length && (
            <section>
              <h4>Selected achievements</h4>
              <ul role="list" className="student-discovery-preview-list">
                {profile.achievements.map(achievement => <li key={achievement.id}><strong>{achievement.title}</strong> · {achievement.issuer}</li>)}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  )
}

function preferencesChanged(previous: DiscoveryPreferences, current: DiscoveryPreferences) {
  return JSON.stringify(previous) !== JSON.stringify(current)
}

type SelectionList = 'skillIds' | 'projectIds' | 'achievementIds'

export function DiscoverySettings({ passport, activity, accountId }: { passport: Passport; activity: ProjectActivity; accountId: string }) {
  const [saved, setSaved] = useState(loadDiscoveryPreferences)
  const [draft, setDraft] = useState(saved)
  const [baseline, setBaseline] = useState(saved)
  const [busy, setBusy] = useState(false)
  const [previewSaved, setPreviewSaved] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const dirty = preferencesChanged({ ...baseline, enabled: draft.enabled }, draft)
  const conflict = dirty && preferencesChanged(baseline, saved)
  useUnsavedDraft(dirty)

  useEffect(() => {
    function refresh() {
      const latest = loadDiscoveryPreferences()
      setSaved(latest)
      if (!dirty) {
        setDraft(latest)
        setBaseline(latest)
      }
    }
    function sync(event: StorageEvent) {
      if (event.storageArea === localStorage && isDiscoveryStorageKey(event.key)) refresh()
    }
    window.addEventListener('storage', sync)
    window.addEventListener('pageshow', refresh)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('pageshow', refresh)
    }
  }, [dirty])

  const eligible = discoveryOptions(passport, activity)
  const preview = previewDiscovery(passport, activity, draft)
  const visibleProfile = previewSaved ? loadOwnDiscoveryProfile() : undefined

  function update<K extends keyof DiscoveryPreferences>(key: K, value: DiscoveryPreferences[K]) {
    setDraft(previous => ({ ...previous, [key]: value }))
    setError('')
    setNotice('')
  }

  function select(list: SelectionList, id: string, checked: boolean) {
    update(list, checked ? [...draft[list], id] : draft[list].filter(item => item !== id))
  }

  async function persist(intent: 'enable' | 'disable' | 'save', message: string) {
    if (busy) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await saveDiscoveryPreferences(draft, accountId, intent, baseline)
      const latest = loadDiscoveryPreferences()
      setSaved(latest)
      if (intent === 'disable' && dirty) {
        setDraft(previous => ({ ...previous, enabled: false }))
        if (!preferencesChanged({ ...baseline, enabled: false }, latest)) setBaseline(latest)
      } else {
        setDraft(latest)
        setBaseline(latest)
      }
      setNotice(message)
    } catch (cause) {
      const latest = loadDiscoveryPreferences()
      setSaved(latest)
      if (!dirty) {
        setDraft(latest)
        setBaseline(latest)
      }
      setError(cause instanceof Error ? cause.message : 'Talent Discovery settings could not be saved.')
    } finally {
      setBusy(false)
    }
  }

  function showPreview(savedOnly = false) {
    setPreviewSaved(savedOnly)
    dialog.current?.showModal()
  }

  return (
    <div className="student-discovery">
      <nav aria-label="Student settings"><a className="student-discovery-text-link" href={import.meta.env.BASE_URL + 'settings'}>Back to settings</a></nav>
      <header className="student-discovery-heading">
        <p className="student-discovery-kicker">Recruitment privacy</p>
        <h1>Talent Discovery</h1>
        <p>Choose the work and profile information that registered companies in this browser can discover.</p>
      </header>
      <div className="student-discovery-layout">
        <div className="student-discovery-stack">
          <section className="student-discovery-panel" aria-labelledby="discovery-identity">
            <h2 id="discovery-identity">Profile information</h2>
            <p>These choices are separate from public Career Passport visibility and each job application. Contact details stay private.</p>
            <div className="student-discovery-choices">
              {identityOptions.map(({ key, label }) => (
                <label className="student-discovery-choice" key={key}>
                  <input type="checkbox" checked={draft[key]} disabled={busy || !eligible[key]} onChange={event => update(key, event.currentTarget.checked)} />
                  <span>{label}<small>{eligible[key] || 'Add this information in your Career Passport to share it here.'}</small></span>
                </label>
              ))}
            </div>
          </section>
          <section className="student-discovery-panel" aria-labelledby="discovery-evidence">
            <h2 id="discovery-evidence">Skills and project evidence</h2>
            <p>Demonstrated skills are backed by completed work. Other skills you entered in your Passport appear as self-declared.</p>
            {eligible.skills.length > 0 ? <fieldset>
              <legend>Eligible skills</legend>
              {eligible.skills.map(skill => (
                <label className="student-discovery-choice" key={skill.id}>
                  <input type="checkbox" checked={draft.skillIds.includes(skill.id)} disabled={busy} onChange={event => select('skillIds', skill.id, event.currentTarget.checked)} />
                  <span>{skill.name}<small>{skill.kind}</small></span>
                </label>
              ))}
            </fieldset> : <p>No eligible skills yet. Add a skill in your Career Passport or complete a project.</p>}
            {eligible.projects.length > 0 ? <fieldset>
              <legend>Completed projects</legend>
              {eligible.projects.map(project => (
                <label className="student-discovery-choice" key={project.id}>
                  <input type="checkbox" checked={draft.projectIds.includes(project.id)} disabled={busy} onChange={event => select('projectIds', project.id, event.currentTarget.checked)} />
                  <span>{project.title}{project.sample && <small>Sample project</small>}</span>
                </label>
              ))}
              {eligible.projects.some(project => project.feedback) && (
                <label className="student-discovery-choice">
                  <input type="checkbox" checked={draft.feedback} disabled={busy || !draft.projectIds.length} onChange={event => update('feedback', event.currentTarget.checked)} />
                  <span>Include evaluation feedback for selected projects</span>
                </label>
              )}
              {eligible.projects.some(project => project.links.length) && (
                <label className="student-discovery-choice">
                  <input type="checkbox" checked={draft.links} disabled={busy || !draft.projectIds.length} onChange={event => update('links', event.currentTarget.checked)} />
                  <span>Include portfolio links for selected projects<small>Review each link in your preview before sharing.</small></span>
                </label>
              )}
            </fieldset> : <p>No completed project evidence is available to share yet.</p>}
          </section>
          <section className="student-discovery-panel" aria-labelledby="discovery-achievements">
            <h2 id="discovery-achievements">Achievements</h2>
            {eligible.achievements.length > 0 ? eligible.achievements.map(achievement => (
              <label className="student-discovery-choice" key={achievement.id}>
                <input type="checkbox" checked={draft.achievementIds.includes(achievement.id)} disabled={busy} onChange={event => select('achievementIds', achievement.id, event.currentTarget.checked)} />
                <span>{achievement.title}<small>{achievement.issuer}</small></span>
              </label>
            )) : <p>No eligible achievements yet. You can add them in your Career Passport.</p>}
          </section>
        </div>
        <aside className="student-discovery-panel student-discovery-control" aria-labelledby="discovery-visibility">
          <ShieldCheck size={24} aria-hidden="true" />
          <h2 id="discovery-visibility">Recruiter visibility</h2>
          <p><span className="student-discovery-status" data-status={saved.enabled ? 'active' : 'private'}>
            {saved.enabled ? 'Discoverable' : 'Private'}
          </span></p>
          <p>{saved.enabled
            ? 'Registered companies in this browser can discover the information in your saved recruiter profile.'
            : 'Recruiters cannot find you in Talent Discovery. You can still view jobs and apply.'}</p>
          <div className="student-discovery-actions">
            <button type="button" className="button button-secondary compact" onClick={() => showPreview()}>
              <Eye size={16} aria-hidden="true" /> Preview recruiter profile
            </button>
            {saved.enabled && (
              <button type="button" className="student-discovery-text-link" onClick={() => showPreview(true)}>Review what is currently visible</button>
            )}
            {saved.enabled ? (
              <>
                <button type="button" className="button button-primary compact" disabled={!dirty || busy || conflict || !hasVisibleContent(preview)}
                  onClick={() => void persist('save', 'Discoverability choices saved.')}>Save discovery choices</button>
                <button type="button" className="button button-secondary compact" disabled={busy}
                  onClick={() => void persist('disable', 'Talent Discovery is off. You are no longer discoverable.')}>Disable Talent Discovery</button>
              </>
            ) : (
              <>
                <button type="button" className="button button-primary compact" disabled={busy || conflict || !hasVisibleContent(preview)}
                  onClick={() => void persist('enable', 'Talent Discovery is on. Recruiters can find your selected information.')}>Enable Talent Discovery</button>
                {dirty && <button type="button" className="student-discovery-text-link" disabled={busy || conflict}
                  onClick={() => void persist('save', 'Discovery choices saved.')}>Save discovery choices</button>}
              </>
            )}
          </div>
          {!hasVisibleContent(preview) && <p>Choose at least one item to enable discovery.</p>}
          {dirty && <p className="student-discovery-feedback">You have unsaved discoverability choices.</p>}
          {conflict && (
            <div>
              <p role="status">Your saved choices changed in another tab. Reload them before saving new edits.</p>
              <button type="button" className="student-discovery-text-link" onClick={() => {
                setDraft(saved)
                setBaseline(saved)
                setError('')
              }}>Discard edits and reload choices</button>
            </div>
          )}
          {error && <p role="alert" className="student-discovery-error">{error}</p>}
          {notice && <p role="status" className="student-discovery-feedback"><Check size={17} aria-hidden="true" /> {notice}</p>}
        </aside>
      </div>
      <dialog ref={dialog} className="student-discovery-dialog" aria-labelledby="student-discovery-preview">
        <header>
          <div>
            <p className="student-discovery-kicker">Talent Discovery</p>
            <h2 id="student-discovery-preview">Recruiter profile preview</h2>
          </div>
          <form method="dialog">
            <button className="student-discovery-icon" aria-label="Close recruiter profile preview" autoFocus><X size={20} aria-hidden="true" /></button>
          </form>
        </header>
        <p className="student-discovery-feedback"><LockKeyhole size={16} aria-hidden="true" /> {previewSaved ? 'Showing your saved discoverability choices.' : 'Showing your current selections, including unsaved edits.'}</p>
        {previewSaved
          ? visibleProfile ? <RecruiterPreview profile={visibleProfile} /> : <p>No recruiter profile is currently visible.</p>
          : <RecruiterPreview profile={preview} />}
      </dialog>
    </div>
  )
}

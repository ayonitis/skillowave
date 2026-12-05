import { ArrowLeft, ArrowRight, BriefcaseBusiness, Fingerprint, Mail, Search } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { companyJobsStorageKey, loadCompanyJobs } from '../recruitment/company-jobs'
import { formatJobDate, isClosed, type Job } from '../recruitment/jobs'
import {
  invitationMessageLimit, isDiscoveryStorageKey, loadCompanyInvitations, loadDiscoverableStudents, sendInvitation, withdrawInvitation,
  type DiscoveryProfile, type Invitation,
} from './discovery-store'
import './company-talent.css'

const talentPath = import.meta.env.BASE_URL + 'company/talent'
const sentPath = talentPath + '?view=sent'
const jobsPath = import.meta.env.BASE_URL + 'company/jobs'
const filterLabels = {
  skill: 'Demonstrated skill',
  career: 'Career interest',
  education: 'Education or institution',
  project: 'Project experience',
  achievement: 'Achievement',
}

type Filters = Record<keyof typeof filterLabels, string>
const emptyFilters: Filters = { skill: '', career: '', education: '', project: '', achievement: '' }

function nameFor(profile: DiscoveryProfile) {
  return profile.name || 'Student profile'
}

function companyData() {
  return {
    profiles: loadDiscoverableStudents(),
    jobs: loadCompanyJobs().filter(job => job.lifecycle === 'published' && !isClosed(job)),
    invitations: loadCompanyInvitations(),
  }
}

function skillNames(profile: DiscoveryProfile) {
  return profile.skills.filter(skill => skill.kind === 'Demonstrated').map(skill => skill.name)
}

function facets(profile: DiscoveryProfile): Record<keyof Filters, string[]> {
  return {
    skill: skillNames(profile),
    career: profile.career ? [profile.career] : [],
    education: profile.education ? [profile.education] : [],
    project: profile.projects.map(project => project.title),
    achievement: profile.achievements.map(item => item.title),
  }
}

function matchingEvidence(profile: DiscoveryProfile, job?: Job) {
  if (!job) return []
  const normalize = (value: string) => value.trim().toLowerCase()
  const required = new Set(job.requiredSkills.map(normalize))
  const skills = skillNames(profile).filter(skill => required.has(normalize(skill)))
  const projects = profile.projects.filter(project => project.skills.some(skill => required.has(normalize(skill))))
  const meaningfulWords = (text: string) => text.toLowerCase().match(/[a-z]{4,}/g)?.filter(word =>
    !['entry', 'intern', 'junior', 'senior', 'role', 'full', 'time'].includes(word)) ?? []
  const jobWords = new Set(meaningfulWords(job.title + ' ' + job.field))
  const interests = profile.career && meaningfulWords(profile.career).some(word => jobWords.has(word))
  return [
    ...skills.map(skill => skill + ' matches a required skill.'),
    ...projects.map(project => project.title + ' uses a skill listed for this role.'),
    ...(interests ? ['The stated career interest shares a keyword with this vacancy.'] : []),
  ]
}

function TalentNav({ sent }: { sent: boolean }) {
  return <nav className="talent-tabs" aria-label="Talent Discovery sections">
    <a href={talentPath} aria-current={sent ? undefined : 'page'}><Fingerprint size={17} aria-hidden="true" /> Discover</a>
    <a href={sentPath} aria-current={sent ? 'page' : undefined}><Mail size={17} aria-hidden="true" /> Sent invitations</a>
  </nav>
}

function StudentCard({ profile, match, jobId }: { profile: DiscoveryProfile; match: string[]; jobId?: string }) {
  const demonstrated = skillNames(profile)
  const destination = new URLSearchParams({ profile: profile.id })
  if (jobId) destination.set('job', jobId)
  return <li className="company-panel talent-card">
    <h2>{nameFor(profile)}</h2>
    {(profile.career || profile.education) && <p>{[profile.career, profile.education].filter(Boolean).join(' · ')}</p>}
    {demonstrated.length > 0 && <ul className="talent-skills" aria-label="Demonstrated skills">
      {demonstrated.map(skill => <li key={skill}>{skill}</li>)}
    </ul>}
    {!!profile.projects.length && <p><strong>Projects</strong> {profile.projects.map(project => project.title).join(', ')}</p>}
    {!!profile.achievements.length && <p><strong>Achievements</strong> {profile.achievements.map(item => item.title).join(', ')}</p>}
    {!demonstrated.length && !profile.projects.length && <p>No demonstrated skills or completed projects shared.</p>}
    {!!match.length && <ul className="talent-match" aria-label="Related evidence">{match.map(text => <li key={text}>{text}</li>)}</ul>}
    <a className="button button-secondary compact" href={talentPath + '?' + destination}>
      View profile <ArrowRight size={16} aria-hidden="true" />
    </a>
  </li>
}

function ProfileDetail({ profile, jobs, invitations, startingJob, onRefresh }: { profile: DiscoveryProfile; jobs: Job[]; invitations: Invitation[]; startingJob: string; onRefresh: () => void }) {
  const [selectedJob, setSelectedJob] = useState(startingJob)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const job = jobs.find(item => item.id === selectedJob)
  const active = invitations.some(item => item.studentId === profile.id && item.jobId === job?.id && ['Pending', 'Accepted'].includes(item.status))
  const match = matchingEvidence(profile, job)

  async function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!job || busy || active) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await sendInvitation(profile.id, job.id, message)
      setMessage('')
      setNotice('Invitation sent in this browser.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The invitation could not be sent.')
    } finally {
      onRefresh()
      setBusy(false)
    }
  }

  return <>
    <a href={startingJob ? talentPath + '?' + new URLSearchParams({ job: startingJob }) : talentPath} className="talent-back"><ArrowLeft size={16} aria-hidden="true" /> Back to Talent Discovery</a>
    <header className="company-intro">
      <p className="company-eyebrow">Recruiter-facing profile</p>
      <h1>{nameFor(profile)}</h1>
      {(profile.career || profile.education) && <p>{[profile.career, profile.education].filter(Boolean).join(' · ')}</p>}
    </header>
    <div className="talent-detail-grid">
      <section className="company-panel talent-detail" aria-label="Information shared by the student">
        {profile.overview && <div><h2>Professional overview</h2><p>{profile.overview}</p></div>}
        <div>
          <h2>Skills</h2>
          {profile.skills.length ? <ul className="talent-evidence">
            {profile.skills.map(skill => <li key={skill.id}>
              <strong>{skill.name}</strong> <span className="talent-kind">{skill.kind}</span>
              {skill.evidence.length > 0 && <p>Shared project evidence: {skill.evidence.join(', ')}</p>}
            </li>)}
          </ul> : <p>No skills shared.</p>}
        </div>
        <div>
          <h2>Completed projects</h2>
          {profile.projects.length ? <ul className="talent-evidence">{profile.projects.map(project => <li key={project.id}>
            <h3>{project.title} {project.sample && <span className="talent-kind">Demo sample</span>}</h3>
            <p>{project.description}</p>
            {project.feedback && <p>{project.feedback}</p>}
            {!!project.links.length && <ul className="talent-links">{project.links.map(link =>
              <li key={link.url}><a href={link.url} target="_blank" rel="noreferrer">{link.label}</a></li>)}</ul>}
          </li>)}</ul> : <p>No completed projects shared.</p>}
        </div>
        {!!profile.achievements.length && <div><h2>Achievements</h2>
          <ul className="talent-evidence">{profile.achievements.map(item => <li key={item.id}>
            <strong>{item.title}</strong> <p>{item.issuer} · Student-reported</p>
          </li>)}</ul>
        </div>}
      </section>
      <aside className="company-panel talent-invite">
        <h2>Invite to apply</h2>
        <p>An invitation is optional for the student. They choose whether to respond and what to share in an application.</p>
        {jobs.length ? <form onSubmit={invite}>
          <label>Your published vacancy
            <select required value={job?.id ?? ''} onChange={event => { setSelectedJob(event.currentTarget.value); setError(''); setNotice('') }}>
              <option value="">Choose a vacancy</option>
              {jobs.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
            </select>
          </label>
          {job && (match.length ? <ul className="talent-match" aria-label="Related evidence">{match.map(text => <li key={text}>{text}</li>)}</ul>
            : <p>No related skills, projects, or career interests were shared for this vacancy.</p>)}
          <label>Invitation message
            <textarea required rows={4} maxLength={invitationMessageLimit} value={message} onChange={event => setMessage(event.currentTarget.value)} />
          </label>
          {active && <p>An active invitation already exists for this vacancy.</p>}
          {error && <p role="alert" className="talent-error">{error}</p>}
          {notice && <p role="status">{notice}</p>}
          <button type="submit" className="button button-primary compact" disabled={!job || active || busy || !message.trim()}>{busy ? 'Sending…' : 'Send invitation'}</button>
        </form> : <><p>Publish a vacancy to send invitations.</p><a className="button button-secondary compact" href={jobsPath}>Manage job posts</a></>}
      </aside>
    </div>
  </>
}

function SentInvitations({ invitations, profiles, onRefresh }: { invitations: Invitation[]; profiles: DiscoveryProfile[]; onRefresh: () => void }) {
  const [pending, setPending] = useState('')
  const [result, setResult] = useState('')
  const [error, setError] = useState('')

  async function withdraw(id: string) {
    if (pending) return
    setPending(id)
    setError('')
    setResult('')
    try {
      await withdrawInvitation(id)
      setResult('Invitation withdrawn.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not withdraw the invitation.')
    } finally {
      onRefresh()
      setPending('')
    }
  }

  return <section aria-labelledby="sent-heading" className="talent-sent">
    <h2 id="sent-heading">Sent invitations</h2>
    {result && <p role="status">{result}</p>}
    {error && <p role="alert" className="talent-error">{error}</p>}
    {invitations.length ? <ul className="talent-results">
      {invitations.map(item => {
        const profile = profiles.find(entry => entry.id === item.studentId)
        return <li className="company-panel talent-sent-card" key={item.id}>
          <div className="talent-sent-title"><h3>{item.jobTitle}</h3><span className="talent-kind">{item.status}</span></div>
          <p>{profile ? nameFor(profile) : 'Profile currently unavailable'}</p>
          <p>{item.message}</p>
          <p className="talent-reference">Invitation {item.id} · <time dateTime={item.createdAt}>{formatJobDate(item.createdAt)}</time></p>
          {item.status === 'Pending' && <button type="button" className="button button-secondary compact" disabled={!!pending} onClick={() => void withdraw(item.id)}>
            {pending === item.id ? 'Withdrawing…' : 'Withdraw invitation'}
          </button>}
        </li>
      })}
    </ul> : <div className="company-panel"><p>No invitations sent yet. Open a discoverable student’s profile to invite them to apply.</p>
      <a className="button button-secondary compact" href={talentPath}>Browse profiles</a>
    </div>}
  </section>
}

export function CompanyTalent() {
  const [{ profiles, jobs, invitations }, setData] = useState(companyData)
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState(emptyFilters)
  const [jobId, setJobId] = useState(() => new URLSearchParams(window.location.search).get('job') ?? '')
  const params = new URLSearchParams(window.location.search)
  const profileId = params.get('profile')
  const sent = params.get('view') === 'sent'
  const activeJob = jobs.find(job => job.id === jobId)
  const refresh = () => setData(companyData())

  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.storageArea === localStorage && (isDiscoveryStorageKey(event.key) || event.key === companyJobsStorageKey)) refresh()
    }
    window.addEventListener('storage', sync)
    window.addEventListener('pageshow', refresh)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('pageshow', refresh)
    }
  }, [])

  if (profileId) {
    const profile = profiles.find(item => item.id === profileId)
    return profile ? <ProfileDetail key={profile.id} profile={profile} jobs={jobs} invitations={invitations} startingJob={jobId} onRefresh={refresh} /> : <>
      <a href={talentPath} className="talent-back"><ArrowLeft size={16} aria-hidden="true" /> Back to Talent Discovery</a>
      <div className="company-panel"><h1>Profile unavailable</h1><p>The student’s profile is no longer available for discovery.</p></div>
    </>
  }

  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const options = Object.entries(filterLabels).map(([key, label]) => {
    const field = key as keyof Filters
    const values = [...new Set(profiles.flatMap(profile => facets(profile)[field]))].sort((a, b) => a.localeCompare(b))
    return { field, label, values }
  })
  const filtersActive = Boolean(query || Object.values(filters).some(Boolean) || activeJob)
  const visible = profiles.map(profile => ({ profile, match: matchingEvidence(profile, activeJob) })).filter(({ profile, match }) => {
    if (activeJob && !match.length) return false
    const fields = facets(profile)
    const searchable = [profile.name, profile.overview, ...Object.values(fields).flat(),
      ...profile.projects.map(item => item.description), ...profile.achievements.map(item => item.issuer)].join(' ').toLowerCase()
    return terms.every(term => searchable.includes(term)) &&
      (Object.keys(filters) as (keyof Filters)[]).every(key => !filters[key] || fields[key].includes(filters[key]))
  })

  function clear() {
    setQuery('')
    setFilters(emptyFilters)
    setJobId('')
  }

  return <>
    <header className="company-intro talent-intro">
      <p className="company-eyebrow">Company workspace</p>
      <h1>Talent Discovery</h1>
      <p>Find students who chose to share their work with companies in this browser.</p>
    </header>
    <TalentNav sent={sent} />
    {sent ? <SentInvitations invitations={invitations} profiles={profiles} onRefresh={refresh} /> : <>
      <section className="company-panel talent-filters" aria-label="Search and filter student profiles">
        <label>Search students
          <span className="talent-search"><Search size={18} aria-hidden="true" />
            <input type="search" value={query} onChange={event => setQuery(event.currentTarget.value)} placeholder="Name, skill, project or institution" />
          </span>
        </label>
        <div className="talent-filter-grid">
          {options.map(({ field, label, values }) => <label key={field}>{label}
            <select value={filters[field]} onChange={event => { const value = event.currentTarget.value; setFilters(current => ({ ...current, [field]: value })) }}>
              <option value="">All</option>{values.map(value => <option key={value}>{value}</option>)}
            </select>
          </label>)}
          <label><span className="talent-job-label"><BriefcaseBusiness size={15} aria-hidden="true" /> Match to a vacancy</span>
            <select value={activeJob?.id ?? ''} onChange={event => setJobId(event.currentTarget.value)}>
              <option value="">Any vacancy</option>{jobs.map(job => <option key={job.id} value={job.id}>{job.title}</option>)}
            </select>
          </label>
        </div>
        <div className="talent-filter-footer">
          <button type="button" className="button button-secondary compact" disabled={!filtersActive} onClick={clear}>Clear filters</button>
          {activeJob && <p>Results use shared skills, project evidence, and career keywords for this vacancy.</p>}
        </div>
      </section>
      <p className="talent-count" role="status">{visible.length} {visible.length === 1 ? 'profile' : 'profiles'}</p>
      {visible.length ? <ul className="talent-results">{visible.map(({ profile, match }) => <StudentCard key={profile.id} profile={profile} match={match} jobId={activeJob?.id} />)}</ul> :
        <section className="company-panel talent-empty">
          <Fingerprint size={25} aria-hidden="true" />
          <h2>{profiles.length ? 'No matching profiles' : 'No discoverable students yet'}</h2>
          <p>{profiles.length ? 'Try a shorter search or clear the filters.' : 'Profiles appear here when a student enables discovery and chooses what to share.'}</p>
          {filtersActive && <button type="button" className="button button-secondary compact" onClick={clear}>Clear filters</button>}
        </section>}
    </>}
  </>
}

import { ArrowRight, LockKeyhole } from 'lucide-react'
import { useState } from 'react'
import type { TalentProfile } from './talent-projection'
import './industry-talent.css'

const samples: TalentProfile[] = [
  {
    id: 'sample-arin', source: 'sample', name: 'Arin Noor', career: 'Frontend Developer',
    intro: 'Practices building keyboard-friendly interfaces with clear feedback.',
    skills: ['Accessibility', 'JavaScript'],
    projects: [{
      title: 'Community services kiosk', category: 'Frontend development',
      description: 'Documented a keyboard-only walkthrough for a directory with interactive filters.',
      methods: ['Prototype', 'Test notes'],
    }],
    achievements: [], contact: [], availability: 'Available for remote mentorship',
    challenges: ['Accessible interface challenge'],
  },
  {
    id: 'sample-lina', source: 'sample', name: 'Lina Torres', career: 'Data Analyst',
    intro: 'Turns small public datasets into explanations people can verify.',
    skills: ['SQL', 'Data visualization'],
    projects: [{
      title: 'Neighborhood transit explorer', category: 'Data and databases',
      description: 'Charted changes in ridership by route and documented how missing values were handled.',
      methods: ['Repository', 'Written explanation'],
    }],
    achievements: [], contact: [], availability: 'Available for workshops',
  },
  {
    id: 'sample-sami', source: 'sample', name: 'Sami Bose', career: 'UI/UX Designer',
    intro: 'Uses interview observations and prototype testing to improve navigation.',
    skills: ['UI Design', 'UX Research'],
    projects: [{
      title: 'Campus event finder', category: 'Interface design',
      description: 'Created a mobile navigation prototype and a short summary of what changed after usability testing.',
      methods: ['Prototype', 'Written explanation'],
    }],
    achievements: [], contact: [],
  },
]

type Filter = 'skill' | 'career' | 'category' | 'evidence'
const filterLabels: Record<Filter, string> = {
  skill: 'Skill',
  career: 'Career interest',
  category: 'Project category',
  evidence: 'Evidence type',
}
const emptyFilters: Record<Filter, string> = { skill: '', career: '', category: '', evidence: '' }

function fields(profile: TalentProfile): Record<Filter, string[]> {
  return {
    skill: profile.skills,
    career: profile.career ? [profile.career] : [],
    category: profile.projects.map(project => project.category),
    evidence: profile.projects.flatMap(project => project.methods),
  }
}

function TalentCard({ profile }: { profile: TalentProfile }) {
  const title = profile.name || 'Shared student profile'
  const initials = profile.name ? profile.name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase() : 'SW'
  return (
    <li className="industry-talent-card">
      <span className="industry-talent-mark" aria-hidden="true">{initials}</span>
      <article aria-label={title}>
        <p className="industry-talent-kicker">{profile.source === 'sample' ? 'Fictional sample profile' : 'Your opted-in Passport preview'}</p>
        <h3>{title}</h3>
        {profile.career && <p><strong>{profile.career}</strong></p>}
        {profile.intro && <p className="industry-talent-muted">{profile.intro}</p>}
        {profile.skills.length > 0 && <p>Demonstrated skills: {profile.skills.join(' · ')}</p>}
        {profile.availability && <p>{profile.availability}</p>}
        <details>
          <summary>View evidence and shared details</summary>
          <div className="industry-talent-evidence">
            {profile.projects.length > 0 && (
              <ul role="list" aria-label="Project evidence">
                {profile.projects.map(project => (
                  <li key={project.title}>
                    <strong>{project.title}</strong><p>{project.category} · {project.description}</p>
                    {project.methods.length > 0 && <p>Evidence: {project.methods.join(', ')}</p>}
                    {project.feedback && <p>Sample feedback: {project.feedback}</p>}
                  </li>
                ))}
              </ul>
            )}
            {profile.challenges?.length ? <p>Challenge participation: {profile.challenges.join(', ')}</p> : null}
            {profile.achievements.length > 0 && <p>Student-added achievements: {profile.achievements.map(entry => entry.title + ' · ' + entry.issuer).join('; ')}</p>}
            {profile.contact.map(field => <p key={field.label}>{field.label}: {field.value}</p>)}
            {!profile.projects.length && !profile.challenges?.length && !profile.achievements.length && !profile.contact.length && (
              <p className="industry-talent-muted">No project evidence, achievements, or contact details have been shared.</p>
            )}
          </div>
        </details>
      </article>
    </li>
  )
}

export function IndustryTalent({ passport, onOpenPrivacy, onOpenCompanies, onOpenChallenges, onOpenOpportunities }: {
  passport: TalentProfile | null
  onOpenPrivacy: () => void
  onOpenCompanies: () => void
  onOpenChallenges: () => void
  onOpenOpportunities: () => void
}) {
  const [filters, setFilters] = useState(emptyFilters)
  const keys = Object.keys(filterLabels) as Filter[]
  const profiles = passport ? [...samples, passport] : samples
  const indexed = profiles.map(profile => ({ profile, terms: fields(profile) }))
  const choices = keys.map(key => ({
    key,
    options: [...new Set(indexed.flatMap(({ terms }) => terms[key]))].sort((left, right) => left.localeCompare(right)),
  }))
  const applied = choices.filter(({ key, options }) => options.includes(filters[key]))
  const results = indexed.filter(({ terms }) => applied.every(({ key }) => terms[key].includes(filters[key])))
  const workflows = [
    { title: 'Create a company profile', text: 'A company could describe its work and the skills students can practice with it.', action: 'View sample profiles', onOpen: onOpenCompanies },
    { title: 'Publish a challenge and define skills', text: 'An employer could set a small brief with deliverables, required skills, and assessment criteria.', action: 'View sample challenges', onOpen: onOpenChallenges },
    { title: 'Publish an internship', text: 'A listing could explain the work, eligibility, location, and application timeline.', action: 'View sample opportunities', onOpen: onOpenOpportunities },
    { title: 'Discover opted-in students', text: 'Employers could explore student-selected project evidence and demonstrated skills.' },
  ]

  return (
    <div className="industry-talent">
      <header className="industry-directory-heading">
        <p className="industry-row-label">Industry Hub · Local employer demonstration</p>
        <h1>Talent Discovery</h1>
        <p>Explore project evidence and skills students choose to share.</p>
      </header>
      <section className="industry-talent-note" aria-labelledby="industry-talent-privacy">
        <LockKeyhole size={22} aria-hidden="true" />
        <div>
          <h2 id="industry-talent-privacy">Discovery with student consent</h2>
          <p className="industry-talent-muted">The directory uses fictional sample profiles. Your Passport appears in this browser only when you opt in, with the sections and fields you choose to share.</p>
        </div>
        <button type="button" className="button button-secondary compact" onClick={onOpenPrivacy}>Manage Passport privacy</button>
      </section>

      <section aria-labelledby="industry-talent-heading">
        <h2 id="industry-talent-heading">Browse shared student evidence</h2>
        <div className="industry-talent-filters" role="group" aria-label="Talent filters">
          {choices.map(({ key, options }) => (
              <label key={key}>{filterLabels[key]}
                <select value={options.includes(filters[key]) ? filters[key] : ''} onChange={event => setFilters({ ...filters, [key]: event.currentTarget.value })}>
                  <option value="">Any {filterLabels[key].toLowerCase()}</option>
                  {options.map(option => <option key={option} value={option}>{option}</option>)}
                </select>
              </label>
          ))}
        </div>
        <div className="industry-talent-results-heading">
          <p className="industry-talent-muted" role="status">{results.length} {results.length === 1 ? 'profile' : 'profiles'}</p>
          {applied.length > 0 && <button type="button" onClick={() => setFilters(emptyFilters)}>Clear talent filters</button>}
        </div>
        {results.length ? (
          <ul className="industry-talent-list" role="list">
            {results.map(({ profile }) => <TalentCard key={profile.id} profile={profile} />)}
          </ul>
        ) : <p className="industry-talent-empty industry-talent-muted">No shared profiles match these filters. Try removing a filter.</p>}
      </section>

      <section className="industry-talent-workflows" aria-labelledby="industry-employer-preview">
        <p className="industry-talent-kicker">Employer workflow preview</p>
        <h2 id="industry-employer-preview">How industry teams could participate</h2>
        <ol role="list">
          {workflows.map(({ title, text, action, onOpen }, index) => (
            <li key={title}>
              <span aria-hidden="true">{index + 1}</span>
              <div>
                <h3>{title}</h3>
                <p className="industry-talent-muted">{text}</p>
                {action && <button type="button" className="industry-talent-workflow-link" onClick={onOpen}>{action} <ArrowRight size={15} aria-hidden="true" /></button>}
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}

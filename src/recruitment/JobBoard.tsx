import { invitationsPath } from '../discovery/discovery-store'
import { ArrowRight, Bookmark, BriefcaseBusiness, MapPin, Search } from 'lucide-react'
import { useState } from 'react'
import {
  applicationsPath, employmentTypes, experienceLevels, formatJobDate, isClosed,
  jobsPath, workplaces, type Job, type JobCompany,
} from './jobs'
import './jobs.css'

const distinct = (values: string[]) => [...new Set(values)].sort()
const filtersFor = (jobs: Job[], companies: Record<string, JobCompany>) => [
  { key: 'employmentType', label: 'Employment type', choices: employmentTypes },
  { key: 'workplace', label: 'Workplace', choices: workplaces },
  { key: 'location', label: 'Location', choices: distinct(jobs.map(job => job.location)) },
  { key: 'experienceLevel', label: 'Experience level', choices: experienceLevels },
  { key: 'field', label: 'Industry / field', choices: distinct(jobs.map(job => companies[job.companyId]?.industry || job.field).filter(Boolean)) },
] as const

type Filters = Partial<Record<(ReturnType<typeof filtersFor>)[number]['key'], string>>
type JobTab = 'browse' | 'saved' | 'applications'

const tabs = [
  { id: 'browse', label: 'Browse jobs', href: jobsPath },
  { id: 'saved', label: 'Saved jobs', href: jobsPath + '/saved' },
  { id: 'applications', label: 'My Applications', href: applicationsPath },
] as const

export function JobNavigation({ active }: { active: JobTab }) {
  return (
    <nav className="recruitment-tabs" aria-label="Job recruitment">
      {tabs.map(tab => (
        <a key={tab.id} href={tab.href} aria-current={tab.id === active ? 'page' : undefined}>{tab.label}</a>
      ))}
      <a href={invitationsPath}>Invitations</a>
    </nav>
  )
}

export function CompanyMark({ company }: { company: JobCompany }) {
  return <span aria-hidden="true" className="recruitment-mark">{company.logo ? <img src={company.logo} alt="" /> : company.initials}</span>
}

export function SkillTags({ skills }: { skills: string[] }) {
  return <ul role="list" className="recruitment-skills">{skills.map(skill => <li key={skill}>{skill}</li>)}</ul>
}

function JobCard({ job, company, saved, onToggleSave }: { job: Job; company: JobCompany; saved: boolean; onToggleSave: () => void }) {
  const closed = isClosed(job)
  const href = jobsPath + '/' + job.id
  return (
    <li>
      <article className="recruitment-card" aria-labelledby={'job-' + job.id}>
        <header className="recruitment-card-heading">
          <CompanyMark company={company} />
          <div>
            <p>{company.name}{company.verification && <span className="recruitment-status">{company.verification}</span>}</p>
            <h2 id={'job-' + job.id}><a href={href}>{job.title}</a></h2>
          </div>
          <button
            type="button"
            aria-pressed={saved}
            aria-label={'Bookmark ' + job.title}
            title={saved ? 'Remove bookmark' : 'Save job'}
            className="recruitment-bookmark"
            onClick={onToggleSave}
          >
            <Bookmark size={19} aria-hidden="true" fill={saved ? 'currentColor' : 'none'} />
          </button>
        </header>
        <ul role="list" className="recruitment-metadata">
          <li><BriefcaseBusiness size={15} aria-hidden="true" /> {job.employmentType}</li>
          <li><MapPin size={15} aria-hidden="true" /> {job.workplace} · {job.location}</li>
        </ul>
        {job.compensation && <p className="recruitment-pay">{job.compensation}</p>}
        <SkillTags skills={job.requiredSkills.slice(0, 4)} />
        <footer className="recruitment-card-footer">
          <div className="recruitment-dates">
            <span>Posted <time dateTime={job.postedDate}>{formatJobDate(job.postedDate)}</time></span>
            <span>{closed ? 'Closed' : 'Apply by'} <time dateTime={job.deadline}>{formatJobDate(job.deadline)}</time></span>
          </div>
          <a href={href} aria-label={'View details for ' + job.title}>View details <ArrowRight size={15} aria-hidden="true" /></a>
        </footer>
      </article>
    </li>
  )
}

function closingWithin(job: Job, days: number) {
  const until = new Date()
  until.setDate(until.getDate() + days)
  return !isClosed(job) && job.deadline <= until.toLocaleDateString('sv-SE')
}

export function JobBoard({ jobs, companies, savedIds, onToggleSave, savedOnly = false }: {
  jobs: Job[]
  companies: Record<string, JobCompany>
  savedIds: string[]
  onToggleSave: (id: string) => void
  savedOnly?: boolean
}) {
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState<Filters>({})
  const [deadline, setDeadline] = useState('')

  const filterFields = filtersFor(jobs, companies)
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
  const hasFilters = Boolean(query || deadline || Object.values(filters).some(Boolean))
  const visible = jobs.filter(job => {
    const company = companies[job.companyId]
    if (!company || (savedOnly && !savedIds.includes(job.id))) return false
    if (!savedOnly && job.source === 'company' && isClosed(job)) return false
    if (filterFields.some(({ key }) => filters[key] && (key === 'field' ? company.industry || job.field : job[key]) !== filters[key])) return false
    if (deadline === 'open' && isClosed(job)) return false
    if (deadline === 'closed' && !isClosed(job)) return false
    if (deadline === '7' || deadline === '30') {
      if (!closingWithin(job, Number(deadline))) return false
    }
    const searchable = [job.title, company.name, job.description, company.industry, job.field, job.location, ...job.requiredSkills, ...job.preferredSkills].join(' ').toLowerCase()
    return terms.every(term => searchable.includes(term))
  })

  const clear = () => {
    setQuery('')
    setFilters({})
    setDeadline('')
  }

  return (
    <div className="recruitment-page">
      <header className="recruitment-intro">
        <p className="recruitment-eyebrow">Student workspace <span> / </span> Job Recruitment</p>
        <h1>{savedOnly ? 'Saved jobs' : 'Find your next role'}</h1>
        <p>{savedOnly ? 'Revisit bookmarked vacancies, including ones that have since closed.' : 'Explore internships and jobs, then choose the work you want to share when you apply.'}</p>
        <p className="recruitment-demo">Browser-local vacancies and fictional samples</p>
      </header>
      <JobNavigation active={savedOnly ? 'saved' : 'browse'} />
      <section className="recruitment-filters" aria-label="Find vacancies">
        <label className="recruitment-search">
          <span>Search vacancies</span>
          <span className="recruitment-search-box">
            <Search size={19} aria-hidden="true" />
            <input type="search" value={query} placeholder="Job title, company, skill, or keyword" onChange={event => setQuery(event.target.value)} />
          </span>
        </label>
        <div className="recruitment-filter-grid">
          {filterFields.map(({ key, label, choices }) => (
            <div className="recruitment-filter" key={key}>
              <label htmlFor={'vacancy-filter-' + key}>{label}</label>
              <select id={'vacancy-filter-' + key} value={filters[key] ?? ''} onChange={event => setFilters(current => ({ ...current, [key]: event.target.value }))}>
                <option value="">Any</option>
                {choices.map(choice => <option key={choice}>{choice}</option>)}
              </select>
            </div>
          ))}
          <div className="recruitment-filter">
            <label htmlFor="vacancy-filter-deadline">Application deadline</label>
            <select id="vacancy-filter-deadline" value={deadline} onChange={event => setDeadline(event.target.value)}>
              <option value="">Any</option>
              <option value="open">Accepting applications</option>
              <option value="7">Within 7 days</option>
              <option value="30">Within 30 days</option>
              <option value="closed">Closed or expired</option>
            </select>
          </div>
        </div>
        <button type="button" className="recruitment-clear" onClick={clear} disabled={!hasFilters}>Clear all filters</button>
      </section>
      <p className="recruitment-count" role="status">{visible.length} {visible.length === 1 ? 'vacancy' : 'vacancies'}</p>
      {visible.length ? (
        <ul role="list" className="recruitment-results">
          {visible.map(job => <JobCard key={job.id} job={job} company={companies[job.companyId]} saved={savedIds.includes(job.id)} onToggleSave={() => onToggleSave(job.id)} />)}
        </ul>
      ) : (
        <section className="recruitment-empty">
          <h2>{hasFilters ? 'No vacancies match these filters' : 'No saved jobs yet'}</h2>
          <p>{hasFilters ? 'Try another search term or clear the filters to see more vacancies.' : 'Bookmark vacancies from the job board to keep them here for later.'}</p>
          {hasFilters ? <button type="button" className="button button-secondary compact" onClick={clear}>Clear filters</button>
            : <a className="button button-secondary compact" href={jobsPath}>Browse jobs</a>}
        </section>
      )}
    </div>
  )
}

import { ArrowLeft, Bookmark, BriefcaseBusiness, MapPin } from 'lucide-react'
import { CompanyMark, SkillTags } from './JobBoard'
import { applicationsPath, formatJobDate, isClosed, jobsPath, type Job, type JobCompany } from './jobs'

type EvidenceLabel = 'Demonstrated' | 'Developing' | 'Not yet evidenced'

export function JobDetails({ job, company, saved, onToggleSave, applied, evidence }: {
  job: Job
  company: JobCompany
  saved: boolean
  onToggleSave: () => void
  applied: boolean
  evidence: Record<string, EvidenceLabel>
}) {
  const closed = isClosed(job)
  return (
    <div className="recruitment-page recruitment-details">
      <a className="recruitment-back" href={jobsPath}><ArrowLeft size={16} aria-hidden="true" /> Browse jobs</a>
      <header className="recruitment-detail-heading">
        <CompanyMark company={company} />
        <div>
          <p className="recruitment-eyebrow">{company.name} <span className="recruitment-status">{company.verification ?? 'Verification not listed'}</span></p>
          <h1>{job.title}</h1>
          <ul role="list" className="recruitment-metadata">
            <li><BriefcaseBusiness size={16} aria-hidden="true" /> {job.employmentType} · {job.experienceLevel}</li>
            <li><MapPin size={16} aria-hidden="true" /> {job.workplace} · {job.location}</li>
          </ul>
          {job.source === 'demo' && <p className="recruitment-demo">Demo vacancy · Fictional employer</p>}
        </div>
      </header>
      <div className="recruitment-detail-grid">
        <div className="recruitment-detail-copy">
          <section aria-labelledby="job-about">
            <h2 id="job-about">About the role</h2>
            <p>{job.description}</p>
            <h3>Responsibilities</h3>
            <ul className="recruitment-bullets">{job.responsibilities.map(item => <li key={item}>{item}</li>)}</ul>
          </section>
          <section aria-labelledby="job-requirements">
            <h2 id="job-requirements">What you’ll bring</h2>
            <h3>Required skills</h3>
            <SkillTags skills={job.requiredSkills} />
            {job.preferredSkills.length > 0 && <><h3>Preferred skills</h3><SkillTags skills={job.preferredSkills} /></>}
            {!!job.requirements?.length && <><h3>Requirements</h3><ul className="recruitment-bullets">{job.requirements.map(item => <li key={item}>{item}</li>)}</ul></>}
            {job.education && <><h3>Education</h3><p>{job.education}</p></>}
            {job.experience && <><h3>Experience</h3><p>{job.experience}</p></>}
          </section>
          <section aria-labelledby="job-evidence">
            <h2 id="job-evidence">Your skill evidence</h2>
            <p>This private comparison uses your Career Passport and available project evidence. The demo student workspace includes sample project activity. You can apply regardless of the labels below.</p>
            <dl className="recruitment-evidence">
              {job.requiredSkills.map(skill => (
                <div key={skill}>
                  <dt>{skill}</dt>
                  <dd>{evidence[skill] ?? 'Not yet evidenced'}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section aria-labelledby="job-company">
            <h2 id="job-company">About {company.name}</h2>
            <p>{company.summary || 'This company has not added an overview yet.'}</p>
            {(company.companySize || company.location) && <p>{[company.companySize && company.companySize + ' employees', company.location].filter(Boolean).join(' · ')}</p>}
            {(company.website || company.linkedin) && <ul className="recruitment-bullets">
              {company.website && <li><a href={company.website} target="_blank" rel="noreferrer">Company website</a></li>}
              {company.linkedin && <li><a href={company.linkedin} target="_blank" rel="noreferrer">Company LinkedIn</a></li>}
            </ul>}
          </section>
        </div>
        <aside className="recruitment-detail-aside" aria-labelledby="job-application">
          <h2 id="job-application">Application details</h2>
          <dl>
            <div><dt>Posted</dt><dd><time dateTime={job.postedDate}>{formatJobDate(job.postedDate)}</time></dd></div>
            <div><dt>Deadline</dt><dd><time dateTime={job.deadline}>{formatJobDate(job.deadline)}</time></dd></div>
            <div><dt>Industry / field</dt><dd>{company.industry || job.field || 'Not listed'}</dd></div>
            {job.compensation && <div><dt>Compensation</dt><dd>{job.compensation}</dd></div>}
            {job.openings && <div><dt>Openings</dt><dd>{job.openings}</dd></div>}
          </dl>
          <p>{job.instructions}</p>
          {closed && <p className="recruitment-closed">This vacancy is closed to new applications.</p>}
          <div className="recruitment-detail-actions">
            {applied ? <a className="button button-primary compact" href={applicationsPath}>View My Applications</a>
              : !closed && <a className="button button-primary compact" href={jobsPath + '/' + job.id + '/apply'}>Apply Now</a>}
            <button type="button" className="button button-secondary compact" aria-pressed={saved} onClick={onToggleSave}>
              <Bookmark size={17} aria-hidden="true" fill={saved ? 'currentColor' : 'none'} /> {saved ? 'Remove Saved Job' : 'Save Job'}
            </button>
          </div>
        </aside>
      </div>
    </div>
  )
}

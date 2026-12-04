import { ArrowRight, BriefcaseBusiness, Building2, Compass, Fingerprint } from 'lucide-react'
import { challenges, companies, formatIndustryDate, opportunities } from './industry-data'
import { IndustryDirectories } from './IndustryDirectories'
import type { IndustryActivity } from './industry-state'
import { IndustryTalent } from './IndustryTalent'
import type { TalentProfile } from './talent-projection'
import './industry.css'

const sections = [
  { id: 'companies', label: 'Company directory', icon: Building2 },
  { id: 'challenges', label: 'Challenges', icon: Compass },
  { id: 'opportunities', label: 'Opportunities', icon: BriefcaseBusiness },
  { id: 'talent', label: 'Talent Discovery', icon: Fingerprint },
] as const

const topSkills = [...new Set(challenges.flatMap(challenge => challenge.skills))].slice(0, 8)

function Hub({ onNavigate, onOpenRoadmap }: { onNavigate: (path?: string) => void; onOpenRoadmap: () => void }) {
  return (
    <>
      <header className="industry-hub-lead">
        <p className="industry-workspace-kicker">Student workspace · Industry demonstration</p>
        <h1>Industry Hub</h1>
        <p>Take what you’re learning into a practical brief. Explore how industry challenges, internships, and mentorship could connect to the skills you’re building.</p>
      </header>
      <div className="industry-hub-sections" aria-label="Explore the ecosystem">
        {sections.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" onClick={() => onNavigate(id)}>
            <Icon size={20} aria-hidden="true" /><span>{label}</span><ArrowRight size={16} aria-hidden="true" />
          </button>
        ))}
      </div>
      <div className="industry-hub-columns">
        <section className="industry-hub-panel" aria-labelledby="industry-partners-heading">
          <h2 id="industry-partners-heading">Featured sample partners</h2>
          <p>Fictional organizations illustrate how partners could connect coursework and industry practice.</p>
          <ul role="list">
            {companies.slice(0, 3).map(company => (
              <li key={company.id}>
                <span className="industry-company-mark" aria-hidden="true">{company.mark}</span>
                <div><button className="industry-hub-link" type="button" onClick={() => onNavigate('companies/' + company.id)}>{company.name}</button><p>{company.category}</p></div>
              </li>
            ))}
          </ul>
        </section>
        <section className="industry-hub-panel" aria-labelledby="industry-briefs-heading">
          <h2 id="industry-briefs-heading">Featured challenges</h2>
          <p>Work through an industry-style problem with a clear scope and deliverables.</p>
          <ul role="list">
            {challenges.slice(0, 3).map(challenge => (
              <li key={challenge.id}>
                <div><button className="industry-hub-link" type="button" onClick={() => onNavigate('challenges/' + challenge.id)}>{challenge.title}</button><p>{challenge.difficulty} · {challenge.hours}</p></div>
              </li>
            ))}
          </ul>
        </section>
        <section className="industry-hub-panel" aria-labelledby="industry-upcoming-heading">
          <h2 id="industry-upcoming-heading">Upcoming sample opportunities</h2>
          <ul role="list">
            {[...opportunities].sort((first, second) => first.date.localeCompare(second.date)).slice(0, 3).map(item => (
              <li key={item.id}>
                <div><button className="industry-hub-link" type="button" onClick={() => onNavigate('opportunities/' + item.id)}>{item.title}</button><p>{item.type} · {item.dateLabel} <time dateTime={item.date}>{formatIndustryDate(item.date)}</time></p></div>
              </li>
            ))}
          </ul>
        </section>
        <section className="industry-hub-panel" aria-labelledby="industry-skills-heading">
          <h2 id="industry-skills-heading">Skills appearing in sample briefs</h2>
          <ul className="industry-hub-skills" role="list">{topSkills.map(skill => <li key={skill}>{skill}</li>)}</ul>
          <button className="button button-secondary compact" type="button" onClick={onOpenRoadmap}>Compare with Career Roadmap</button>
        </section>
      </div>
    </>
  )
}

export function IndustryPage({ path, career, activity, passport, onNavigate, onAction, onOpenProject, onOpenRoadmap, onAskMentor, onOpenPrivacy }: {
  path?: string; career: string; activity: IndustryActivity; passport: TalentProfile | null
  onNavigate: (path?: string) => void
  onAction: (action: keyof IndustryActivity, id: string) => void
  onOpenProject: (id: string) => void
  onOpenRoadmap: () => void
  onAskMentor: (prompt: string) => void
  onOpenPrivacy: () => void
}) {
  const [section, id, extra] = path?.split('/') ?? []
  return (
    <div className="industry-workspace">
      <nav className="industry-workspace-nav" aria-label="Industry sections">
        <button type="button" aria-current={!section ? 'page' : undefined} onClick={() => onNavigate()}>Overview</button>
        {sections.map(item => <button key={item.id} type="button" aria-current={section === item.id ? 'page' : undefined} onClick={() => onNavigate(item.id)}>{item.label}</button>)}
      </nav>
      {!section ? <Hub onNavigate={onNavigate} onOpenRoadmap={onOpenRoadmap} />
        : section === 'talent' && !id ? <IndustryTalent passport={passport} onOpenPrivacy={onOpenPrivacy}
          onOpenCompanies={() => onNavigate('companies')} onOpenChallenges={() => onNavigate('challenges')} onOpenOpportunities={() => onNavigate('opportunities')} />
          : !extra && (section === 'companies' || section === 'challenges' || section === 'opportunities') ? (
            <IndustryDirectories key={section} kind={section} id={id} activity={activity} career={career}
              onNavigate={onNavigate} onAction={onAction} onOpenProject={onOpenProject} onOpenRoadmap={onOpenRoadmap} onAskMentor={onAskMentor} />
          ) : (
            <section className="industry-hub-lead">
              <h1>Industry page unavailable</h1>
              <button className="button button-secondary compact" type="button" onClick={() => onNavigate()}>Return to Industry Hub</button>
            </section>
          )}
    </div>
  )
}

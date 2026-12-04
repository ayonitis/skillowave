import { useState } from 'react'
import { cvSections, hasProjectEvidence, type Achievement, type CvSection, type EvidenceProject, type PassportSkill, type Profile } from './passport-data'

const sectionNames: Record<CvSection, string> = {
  introduction: 'Professional introduction', education: 'Education', skills: 'Demonstrated skills',
  projects: 'Projects', achievements: 'Certifications and achievements', contact: 'Contact information',
}

export function PassportCv({ profile, skills, projects, achievements, cv, featured, onVisibility, onEdit }: {
  profile: Profile; skills: PassportSkill[]; projects: EvidenceProject[]; achievements: Achievement[];
  cv: Record<CvSection, boolean>; featured: string[]; onVisibility: (section: CvSection, visible: boolean) => void; onEdit: () => void
}) {
  const [portfolioView, setPortfolioView] = useState(false)
  const demonstrated = skills.filter(skill => skill.status === 'Demonstrated' && skill.evidence.length)
  const eligible = projects.filter(hasProjectEvidence).sort((left, right) => Number(featured.includes(right.project.id)) - Number(featured.includes(left.project.id)))

  return (
    <div className="passport-cv">
      <header className="passport-cv-controls">
        <h2>CV &amp; Portfolio</h2>
        <p>Choose which sections are included in your private previews. Employer sharing has separate controls.</p>
        <div className="passport-actions">
          <button type="button" className="button button-secondary compact" aria-pressed={!portfolioView} onClick={() => setPortfolioView(false)}>CV preview</button>
          <button type="button" className="button button-secondary compact" aria-pressed={portfolioView} onClick={() => setPortfolioView(true)}>Portfolio preview</button>
          <button type="button" className="button button-secondary compact" onClick={onEdit}>Edit profile information</button>
          {!portfolioView && <button type="button" className="button button-primary compact" onClick={() => window.print()}>Print CV / Save PDF</button>}
        </div>
        <fieldset className="passport-cv-options">
          <legend>Preview sections</legend>
          {cvSections.map(section => (
            <label key={section}><input type="checkbox" checked={cv[section]} onChange={event => onVisibility(section, event.currentTarget.checked)} />{sectionNames[section]}</label>
          ))}
        </fieldset>
      </header>
      <article className={portfolioView ? 'passport-document' : 'passport-document passport-cv-document'} aria-label={portfolioView ? 'Portfolio preview' : 'CV preview'}>
        <header><p className="passport-overline">{portfolioView ? 'Portfolio preview' : 'CV preview'} · Demo workspace</p><h3>{profile.name}</h3></header>
        {cv.introduction && <section><h4>Professional introduction</h4><p>{profile.intro || 'No introduction added.'}</p>{profile.career && <p>Career interest: {profile.career}</p>}</section>}
        {cv.education && <section><h4>Education</h4><p>{[profile.institution, profile.department, profile.semester].filter(Boolean).join(' · ') || 'No education details added.'}</p></section>}
        {cv.skills && <section><h4>Demonstrated skills</h4><p>{demonstrated.map(skill => skill.name).join(' · ') || 'No skills with supporting evidence yet.'}</p></section>}
        {cv.projects && (
          <section><h4>Projects</h4>
            {eligible.length ? <ul>{eligible.map(({ project, progress }) => (
              <li key={project.id}><strong>{project.title}</strong> · {progress.status}<p>{project.description}</p>{portfolioView && <p>{project.skills.join(' · ')} · {progress.submissions.length} supporting submissions</p>}</li>
            ))}</ul> : <p>No evaluated or completed projects with submissions yet.</p>}
          </section>
        )}
        {cv.achievements && (
          <section><h4>Certifications and achievements</h4>
            {achievements.length ? <ul>{achievements.map(item => <li key={item.id}><strong>{item.title}</strong> · {item.issuer} · Student-added<p>{item.description}</p></li>)}</ul>
              : <p>No certifications or achievements added.</p>}
          </section>
        )}
        {cv.contact && <section><h4>Contact information</h4>{profile.email || profile.website ? <><p>{profile.email}</p><p>{profile.website}</p></> : <p>No contact information added.</p>}</section>}
      </article>
    </div>
  )
}

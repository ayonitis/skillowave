import { canLeaveWorkspaceDraft } from '../workspace/unsaved-draft'
import { useEffect, useState } from 'react'
import { learning } from '../dashboard/data'
import type { ProjectActivity } from '../projects/project-state'
import { PassportCv } from './PassportCv'
import { PassportPortfolio, PassportTimeline } from './PassportPortfolio'
import { PassportAchievements, PassportSkills } from './PassportRecords'
import { PassportSharing } from './PassportSharing'
import { ProfileOverview } from './ProfileOverview'
import { hasProjectEvidence, passportProjects, passportSkills, type Passport, type Skill } from './passport-data'
import './passport.css'

const views = [
  ['overview', 'Overview'], ['skills', 'Skills'], ['portfolio', 'Project portfolio'], ['timeline', 'Growth timeline'],
  ['achievements', 'Achievements'], ['cv', 'CV & Portfolio'], ['sharing', 'Privacy & sharing'],
] as const
type View = (typeof views)[number][0]

export function PassportPage({ passport, activity, showCv, privacyRequest, onUpdate, onOpenProject, onOpenPassport, onOpenCv, onAskMentor }: {
  passport: Passport; activity: ProjectActivity; showCv: boolean; privacyRequest: number; onUpdate: (update: (value: Passport) => Passport) => void;
  onOpenProject: (id: string) => void; onOpenPassport: () => void; onOpenCv: () => void;
  onAskMentor: (prompt: string) => void;
}) {
  const [view, setView] = useState<Exclude<View, 'cv'>>('overview')
  const [editing, setEditing] = useState(false)
  const current: View = showCv ? 'cv' : view
  useEffect(() => {
    if (privacyRequest) setView('sharing')
  }, [privacyRequest])
  const entries = passportProjects(activity)
  const skills = passportSkills(entries, passport.skills)
  const demonstrated = skills.filter(skill => skill.status === 'Demonstrated')
  const counts = {
    completed: entries.filter(item => item.progress.status === 'Completed').length,
    demonstrated: demonstrated.length,
    achievements: passport.achievements.length,
    submissions: entries.reduce((sum, item) => sum + item.progress.submissions.length, 0),
    milestones: learning.recent.length,
  }

  function choose(next: View) {
    if (current === 'overview' && editing && next !== 'overview') {
      if (!canLeaveWorkspaceDraft()) return
      setEditing(false)
    }
    if (next === 'cv') {
      onOpenCv()
    } else {
      setView(next)
      if (showCv) onOpenPassport()
    }
  }

  function saveSkill(skill: Skill) {
    const existing = skills.find(item => item.name.trim().toLowerCase() === skill.name.trim().toLowerCase() && item.id !== skill.id)
    const id = existing?.id ?? skill.id
    onUpdate(previous => ({ ...previous, skills: [...previous.skills.filter(item => item.id !== id && item.id !== skill.id), { ...skill, id }] }))
  }

  return (
    <div className="career-passport-workspace">
      <header className="passport-workspace-heading">
        <p className="passport-overline">Student workspace · Demo data</p>
        <h1>Career Passport</h1>
        <p>Bring together what you’ve learned, what you’ve built, and the evidence you choose to share.</p>
      </header>
      <nav className="passport-workspace-nav" aria-label="Career Passport views">
        {views.map(([key, label]) => <button key={key} type="button" aria-current={current === key ? 'page' : undefined} onClick={() => choose(key)}>{label}</button>)}
      </nav>
      {current === 'overview' && (
        <ProfileOverview profile={passport.profile} editing={editing} onEditing={setEditing} counts={counts}
          onSave={profile => onUpdate(previous => ({ ...previous, profile, updatedAt: new Date().toISOString() }))} />
      )}
      {current === 'skills' && (
        <>
          <PassportSkills skills={skills} onSave={saveSkill} onOpenProject={onOpenProject} />
          <div className="passport-actions">
            <button type="button" className="button button-secondary compact" onClick={() => {
              const practice = skills.filter(skill => skill.status === 'Developing').slice(0, 4).map(skill => skill.name)
              onAskMentor(['Help me plan my next career learning step toward ' + (passport.profile.career || 'my target role') + '.',
                practice.length ? 'Developing skills: ' + practice.join(', ') + '.' : '',
                demonstrated.length ? 'Skills with sample project evidence: ' + demonstrated.slice(0, 4).map(skill => skill.name).join(', ') + '.' : '',
              ].filter(Boolean).join(' '))
            }}>Ask AI Mentor about my skills</button>
          </div>
        </>
      )}
      {current === 'portfolio' && (
        <PassportPortfolio projects={entries} featured={passport.featured} onOpenProject={onOpenProject}
          onFeature={(id, checked) => {
            if (!entries.some(entry => entry.project.id === id && hasProjectEvidence(entry))) return
            onUpdate(previous => ({
              ...previous,
              featured: checked ? [...new Set([...previous.featured, id])] : previous.featured.filter(item => item !== id),
              updatedAt: new Date().toISOString(),
            }))
          }} />
      )}
      {current === 'timeline' && <PassportTimeline projects={entries} skills={skills} achievements={passport.achievements} updatedAt={passport.updatedAt} onOpenProject={onOpenProject} />}
      {current === 'achievements' && <PassportAchievements achievements={passport.achievements} onSave={achievement => onUpdate(previous => ({
        ...previous, achievements: previous.achievements.some(item => item.id === achievement.id)
          ? previous.achievements.map(item => item.id === achievement.id ? achievement : item)
          : [...previous.achievements, achievement],
      }))} />}
      {current === 'cv' && (
        <PassportCv profile={passport.profile} skills={skills} projects={entries} achievements={passport.achievements}
          cv={passport.cv} featured={passport.featured}
          onVisibility={(section, visible) => onUpdate(previous => ({ ...previous, cv: { ...previous.cv, [section]: visible } }))}
          onEdit={() => { setEditing(true); choose('overview') }} />
      )}
      {current === 'sharing' && (
        <PassportSharing profile={passport.profile} skills={skills} projects={entries} achievements={passport.achievements}
          sharing={passport.sharing} onChange={sharing => onUpdate(previous => ({ ...previous, sharing }))} />
      )}
    </div>
  )
}

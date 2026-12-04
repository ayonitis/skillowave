import { useState } from 'react'
import { ArrowRight, Boxes, Code2, Database, Map, Search } from 'lucide-react'
import { projectCategories, projects, type Project, type ProjectCategory } from './project-data'
import { getProgress, type ProjectActivity, type ProjectStatus } from './project-state'
import './project-discovery.css'

const projectIcons = {
  'campus-navigation': Map,
  'course-registration': Database,
  'task-tracker': Code2,
  'data-structures-visualizer': Boxes,
}

const statuses: ProjectStatus[] = ['Not started', 'In progress', 'Submitted', 'Feedback received', 'Completed']
const skills = [...new Set(projects.flatMap(project => project.skills))].sort()
const effortOptions = [
  { id: 'short', label: 'Up to 7 hours', matches: (project: Project) => project.effort[1] <= 7 },
  { id: 'extended', label: '8–12 hours', matches: (project: Project) => project.effort[0] >= 8 },
]

function ProjectRow({ project, activity, onOpen, showProgress }: {
  project: Project
  activity: ProjectActivity
  onOpen: (id: string) => void
  showProgress: boolean
}) {
  const Icon = projectIcons[project.id as keyof typeof projectIcons] ?? Boxes
  const progress = getProgress(activity, project.id)
  return (
    <li className="project-index-row">
      <span className="project-index-marker" aria-hidden="true"><Icon size={23} strokeWidth={1.65} /></span>
      <div className="project-index-title">
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <p className="project-index-course">{project.course}</p>
        {showProgress && (
          <div className="project-index-progress">
            <progress value={progress.completedSteps.length} max={project.steps.length} aria-label={'Steps completed for ' + project.title} />
            <span>{progress.completedSteps.length} of {project.steps.length} steps</span>
          </div>
        )}
      </div>
      <div className="project-index-metadata">
        <span className="project-status" data-status={progress.status}>{progress.status}</span>
        <p>{project.difficulty} · {project.effort.join('–')} hours</p>
        <p>{project.skills.join(' · ')}</p>
        <button className="project-index-link" type="button" onClick={() => onOpen(project.id)} aria-label={'View details for ' + project.title}>
          View details <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </li>
  )
}

export function ProjectDiscovery({ activity, onOpen }: { activity: ProjectActivity; onOpen: (id: string) => void }) {
  const [view, setView] = useState<'discover' | 'activity'>('discover')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<ProjectCategory | ''>('')
  const [difficulty, setDifficulty] = useState('')
  const [effort, setEffort] = useState('')
  const [skill, setSkill] = useState('')
  const [status, setStatus] = useState<ProjectStatus | ''>('')
  const normalizedQuery = query.trim().toLowerCase()
  const effortFilter = effortOptions.find(option => option.id === effort)
  const visibleProjects = projects.filter(project => view === 'activity'
    ? !status || getProgress(activity, project.id).status === status
    : (!category || project.categories.includes(category))
      && (!difficulty || difficulty === project.difficulty)
      && (!effortFilter || effortFilter.matches(project))
      && (!skill || project.skills.includes(skill))
      && [project.title, project.description, project.course, ...project.concepts, ...project.skills, ...project.categories]
        .join(' ').toLowerCase().includes(normalizedQuery))

  function clearFilters() {
    setQuery('')
    setCategory('')
    setDifficulty('')
    setEffort('')
    setSkill('')
  }

  return (
    <div className="project-index">
      <header className="project-index-intro">
        <p className="project-index-kicker">Mini-Projects · Demo catalog</p>
        <h1>Turn what you learn into what you can build.</h1>
        <p>Explore practical projects designed around your coursework, developing skills, and career goals.</p>
      </header>
      <nav className="project-index-views" aria-label="Mini-Projects views">
        <button type="button" aria-current={view === 'discover' ? 'page' : undefined} onClick={() => setView('discover')}>Discover projects</button>
        <button type="button" aria-current={view === 'activity' ? 'page' : undefined} onClick={() => setView('activity')}>My Projects</button>
      </nav>
      {view === 'discover' ? (
        <div className="project-index-filters">
          <div className="project-index-categories" role="group" aria-label="Project category">
            <button type="button" aria-pressed={!category} onClick={() => setCategory('')}>All projects</button>
            {projectCategories.map(item => <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}
          </div>
          <div className="project-index-inputs">
            <label className="project-index-search">Search projects
              <span><Search size={18} aria-hidden="true" /><input type="search" value={query} placeholder="Title or topic" onChange={event => setQuery(event.currentTarget.value)} /></span>
            </label>
            <label>Difficulty
              <select value={difficulty} onChange={event => setDifficulty(event.currentTarget.value)}>
                <option value="">Any difficulty</option><option>Beginner</option><option>Intermediate</option>
              </select>
            </label>
            <label>Estimated effort
              <select value={effort} onChange={event => setEffort(event.currentTarget.value)}>
                <option value="">Any effort</option>
                {effortOptions.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
              </select>
            </label>
            <label>Skill
              <select value={skill} onChange={event => setSkill(event.currentTarget.value)}>
                <option value="">Any skill</option>
                {skills.map(item => <option key={item}>{item}</option>)}
              </select>
            </label>
          </div>
        </div>
      ) : (
        <div className="project-index-filters project-index-activity-filters">
          <label>Project status
            <select value={status} onChange={event => setStatus(event.currentTarget.value as ProjectStatus | '')}>
              <option value="">All statuses</option>
              {statuses.map(item => <option key={item}>{item}</option>)}
            </select>
          </label>
        </div>
      )}
      <section aria-labelledby="project-index-results">
        <div className="project-index-results-heading">
          <h2 id="project-index-results">{view === 'discover' ? 'Project catalog' : 'My Projects'}</h2>
          <p role="status">{visibleProjects.length} {visibleProjects.length === 1 ? 'project' : 'projects'}</p>
        </div>
        {visibleProjects.length ? (
          <ul className="project-index-list" role="list">
            {visibleProjects.map(project => <ProjectRow key={project.id} project={project} activity={activity} onOpen={onOpen} showProgress={view === 'activity'} />)}
          </ul>
        ) : (
          <div className="project-index-empty">
            <h3>{view === 'discover' ? 'No projects match your filters' : 'No projects at this stage'}</h3>
            <p>{view === 'discover' ? 'Try a different topic, category, difficulty, effort, or skill.' : 'Choose a different status or browse all your projects.'}</p>
            <button className="button button-secondary compact" type="button" onClick={view === 'discover' ? clearFilters : () => setStatus('')}>
              {view === 'discover' ? 'Clear filters' : 'Show all statuses'}
            </button>
          </div>
        )}
      </section>
    </div>
  )
}

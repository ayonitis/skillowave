import { CalendarDays, Compass, Layers3, MessageCircle, NotebookPen } from 'lucide-react'
import './learning-experience.css'

const capabilities = [
  {
    icon: CalendarDays,
    title: 'Academic Planner',
    description: 'Organize courses, assignments, exams, deadlines, and available study time.',
  },
  {
    icon: MessageCircle,
    title: 'AI Mentor',
    description: 'Get on-demand guidance based on your academic background, current knowledge, and career interests.',
  },
  {
    icon: Compass,
    title: 'Skill Gap Analysis',
    description: 'Compare the skills your target career calls for with the abilities you have already demonstrated.',
  },
  {
    icon: Layers3,
    title: 'Practical Mini-Projects',
    description: 'Turn course concepts into manageable projects with prerequisites, objectives, and evaluation criteria.',
  },
]

function StudyPlanPreview() {
  return (
    <figure className="study-plan" aria-labelledby="study-plan-caption">
      <figcaption className="study-plan-caption" id="study-plan-caption">
        <NotebookPen size={18} aria-hidden="true" />
        <span>Sample study plan</span>
      </figcaption>
      <div className="study-plan-content">
        <div className="study-plan-heading">
          <p className="study-plan-course">Human–computer interaction</p>
          <p className="study-plan-title">From wayfinding theory to a campus prototype</p>
        </div>
        <ol className="study-plan-agenda" role="list">
          <li>
            <span className="study-plan-day">Tue</span>
            <div><strong>Review wayfinding principles</strong><span>Course reading · 25 min</span></div>
          </li>
          <li>
            <span className="study-plan-day">Thu</span>
            <div><strong>Observe where students get lost</strong><span>Skill to practice · Field research</span></div>
          </li>
          <li>
            <span className="study-plan-day">Sat</span>
            <div><strong>Sketch a route to the library</strong><span>Campus Navigation Redesign · 45 min</span></div>
          </li>
        </ol>
        <div className="study-plan-note">
          <MessageCircle size={18} aria-hidden="true" />
          <div>
            <p><strong>Sample mentor guidance</strong></p>
            <p>Sketch the most common route first. Then test whether a first-time visitor can find the accessible entrance.</p>
          </div>
        </div>
      </div>
    </figure>
  )
}

export function LearningExperience() {
  return (
    <section className="learning-experience" id="features" tabIndex={-1} aria-labelledby="learning-title">
      <div className="shell learning-layout">
        <div>
          <header className="learning-heading">
            <h2 id="learning-title">A learning experience that understands your journey</h2>
            <p>The planned learning tools help you organize your classes and make time to practice the skills you want to build.</p>
          </header>
          <ul className="learning-capabilities" role="list">
            {capabilities.map(({ icon: Icon, title, description }) => (
              <li key={title}>
                <Icon size={21} aria-hidden="true" />
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <StudyPlanPreview />
      </div>
    </section>
  )
}

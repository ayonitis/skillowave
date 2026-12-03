import { CalendarDays, Compass, Layers3, MessageCircle, NotebookPen } from 'lucide-react'
import './learning-experience.css'

const capabilities = [
  {
    icon: CalendarDays,
    title: 'Academic Planner',
    description: 'Bring your courses, deadlines, exams, and available study time into one plan.',
  },
  {
    icon: MessageCircle,
    title: 'AI Mentor',
    description: 'Get on-demand guidance tailored to your academic background and goals.',
  },
  {
    icon: Compass,
    title: 'Skill Gap Analysis',
    description: 'See which skills matter for your target career and where to focus next.',
  },
  {
    icon: Layers3,
    title: 'Practical Mini-Projects',
    description: 'Turn concepts from your courses into manageable projects with clear deliverables.',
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
            <h2 id="learning-title">The learning experience</h2>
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

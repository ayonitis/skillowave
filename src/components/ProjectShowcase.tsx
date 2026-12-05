import { Clock3, FileCheck2, MapPin, MessageSquareText } from 'lucide-react'
import { CampusMap } from './CampusMap'

const deliverables = ['User flow', 'Wireframes', 'Prototype']
const skills = ['UX research', 'UI design', 'Problem-solving']
const criteria = ['Concept understanding', 'Functionality', 'Design decisions']

export function PrototypeFigure() {
  return (
    <figure className="prototype">
      <div className="prototype-map" aria-hidden="true">
        <div className="map-quad" />
        <div className="map-route" />
        <span className="map-start" />
        <MapPin className="map-pin" size={23} />
        <span className="map-label map-entrance">West entrance</span>
        <span className="map-label map-library">Library</span>
      </div>
      <figcaption>Prototype excerpt · Walking route to the library</figcaption>
    </figure>
  )
}

export function ProjectShowcase() {
  return (
    <article className="project-showcase" id="sample-project" tabIndex={-1} aria-labelledby="project-title">
      <header className="project-header">
        <div className="project-meta">
          <span>Sample student project</span>
          <span><Clock3 size={14} aria-hidden="true" /> 3 hours estimated</span>
        </div>
        <h2 id="project-title">Campus Navigation Redesign</h2>
        <p>Improve navigation around a university campus.</p>
      </header>

      <CampusMap />

      <dl className="project-details">
        <div><dt>Deliverables</dt><dd>{deliverables.join(', ')}</dd></div>
        <div><dt>Skills demonstrated</dt><dd>{skills.join(', ')}</dd></div>
        <div><dt>Evaluation criteria</dt><dd>{criteria.join(', ')}</dd></div>
      </dl>

      <section className="project-evidence" aria-labelledby="evidence-title">
        <h3 id="evidence-title">Project evidence</h3>
        <ul>
          <li><FileCheck2 size={16} aria-hidden="true" /><span><strong>Submission</strong> Campus map prototype and design rationale</span></li>
          <li><MessageSquareText size={16} aria-hidden="true" /><span><strong>Feedback</strong> Make accessible entrances easier to spot.</span></li>
        </ul>
      </section>
    </article>
  )
}

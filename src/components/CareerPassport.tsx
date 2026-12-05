import { ArrowUpRight, BookOpen, FileText, Fingerprint, FolderOpen, LockKeyhole } from 'lucide-react'
import './career-passport.css'

const skills = ['UI design', 'JavaScript', 'Problem-solving']
const timeline = [
  { date: '2026-09', label: 'September', detail: 'Started a human-centered design course' },
  { date: '2026-10', label: 'October', detail: 'Submitted the campus wayfinding prototype' },
  { date: '2026-11', label: 'November', detail: 'Revised the route after accessibility feedback' },
]

export function CareerPassport() {
  return (
    <section className="passport-section" id="career-passport" tabIndex={-1} aria-labelledby="passport-title">
      <div className="shell passport-layout">
        <div className="passport-copy">
          <p className="passport-kicker"><Fingerprint size={18} aria-hidden="true" /> Career Passport</p>
          <h2 id="passport-title">Don’t just tell employers what you know. Show them what you’ve built.</h2>
          <p>Your Career Passport is a professional profile you control. Bring together demonstrated skills, completed projects and submissions, feedback, and evidence from your portfolio or GitHub. Add courses, certifications, and achievements to a timeline that shows how your work develops.</p>
          <p className="passport-privacy"><LockKeyhole size={19} aria-hidden="true" /> <span><strong>You choose what to share.</strong> The local prototype lets you choose what to show in Passport previews, Talent Discovery, and individual applications.</span></p>
        </div>

        <article className="passport-preview" aria-labelledby="passport-preview-title">
          <header className="passport-preview-header">
            <span><Fingerprint size={16} aria-hidden="true" /> Illustrative Career Passport</span>
            <span><LockKeyhole size={14} aria-hidden="true" /> Private view</span>
          </header>
          <div className="passport-profile">
            <span className="passport-initials" aria-hidden="true">MR</span>
            <div>
              <h3 id="passport-preview-title">Maya Rahman</h3>
              <p>Computer Science student · Fictional profile</p>
            </div>
          </div>

          <section className="passport-record" aria-labelledby="passport-project">
            <p className="passport-record-label"><FolderOpen size={15} aria-hidden="true" /> Example of completed work</p>
            <h4 id="passport-project">Campus Navigation Redesign</h4>
            <ul className="passport-skills" role="list" aria-label="Demonstrated skills">
              {skills.map((skill) => <li key={skill}>{skill}</li>)}
            </ul>
            <dl className="passport-evidence">
              <div><dt><FileText size={14} aria-hidden="true" /> Submission</dt><dd>Prototype, user flow, and design rationale</dd></div>
              <div><dt>Evaluation feedback</dt><dd>Clarify accessible entrances and document why alternate routes were excluded.</dd></div>
              <div><dt><ArrowUpRight size={14} aria-hidden="true" /> Portfolio and GitHub</dt><dd>Case study, JavaScript prototype source, and revision notes</dd></div>
              <div><dt><BookOpen size={14} aria-hidden="true" /> Coursework</dt><dd>Human-centered design · Self-reported</dd></div>
              <div><dt>Certifications and achievements</dt><dd>None added</dd></div>
            </dl>
          </section>

          <section className="passport-timeline" aria-labelledby="passport-timeline-title">
            <h4 id="passport-timeline-title">Development timeline</h4>
            <ol role="list">
              {timeline.map(({ date, label, detail }) => (
                <li key={date}><time dateTime={date}>{label}</time><span>{detail}</span></li>
              ))}
            </ol>
          </section>
        </article>
      </div>
    </section>
  )
}

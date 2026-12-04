import { useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Bookmark, BriefcaseBusiness, Flag } from 'lucide-react'
import { challenges, companies, formatIndustryDate, opportunities, type Challenge, type Company, type Opportunity } from './industry-data'
import type { IndustryActivity } from './industry-state'
import './industry-directories.css'

type Kind = 'companies' | 'challenges' | 'opportunities'
type Props = {
  kind: Kind
  id?: string
  activity: IndustryActivity
  career: string
  onNavigate: (path: string) => void
  onAction: (action: keyof IndustryActivity, id: string) => void
  onOpenProject: (id: string) => void
  onOpenRoadmap: () => void
  onAskMentor: (prompt: string) => void
}

const titles = { companies: 'Company directory', challenges: 'Industry challenges', opportunities: 'Opportunities' }
const descriptions = {
  companies: 'Explore fictional teams, their work, and the skills their demo listings call for.',
  challenges: 'Put course concepts to work on fictional employer briefs. Use Mini-Projects to practice the relevant skills.',
  opportunities: 'Browse fictional internships, workshops, mentorship, and learning programs.',
}

function findCompany(id: string) {
  return companies.find(company => company.id === id)
}

function Tags({ values }: { values: string[] }) {
  return <ul className="industry-tags" aria-label="Relevant skills" role="list">{values.map(value => <li key={value} className="industry-tag">{value}</li>)}</ul>
}

function SaveButton({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) {
  return <button type="button" className="button button-secondary compact" aria-label={label} aria-pressed={selected} onClick={onClick}>
    <Bookmark size={15} fill={selected ? 'currentColor' : 'none'} aria-hidden="true" />{selected ? 'Saved' : 'Save'}
  </button>
}

function Row({ mark, category, title, description, meta, skills, children }: {
  mark: ReactNode; category: string; title: string; description: string; meta: ReactNode; skills: string[]; children: ReactNode
}) {
  return <li className="industry-directory-row">
    <span className="industry-logo" aria-hidden="true">{mark}</span>
    <div><p className="industry-row-label">{category}</p><h3>{title}</h3><p className="industry-row-copy">{description}</p><Tags values={skills} /></div>
    <div className="industry-directory-aside">{meta}<div className="industry-directory-actions">{children}</div></div>
  </li>
}

function Filter({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return <label className="industry-filter">{label}<select value={value} onChange={event => onChange(event.currentTarget.value)}>
    <option value="">All</option>{options.map(option => <option key={option}>{option}</option>)}
  </select></label>
}

function DirectoryList({ kind, activity, career, onNavigate, onAction }: Props) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [skill, setSkill] = useState('')
  const [savedOnly, setSavedOnly] = useState(false)
  const [careerOnly, setCareerOnly] = useState(false)
  const entries = kind === 'companies' ? companies : kind === 'challenges' ? challenges : opportunities
  const categories = [...new Set(entries.map(entry => 'mark' in entry ? entry.category : 'difficulty' in entry ? entry.difficulty : entry.type))].sort()
  const skills = [...new Set(entries.flatMap(entry => entry.skills))].sort()
  const search = query.trim().toLowerCase()
  const matches = entries.filter(entry => {
    const company = 'companyId' in entry ? findCompany(entry.companyId)?.name : undefined
    const key = 'mark' in entry ? entry.category : 'difficulty' in entry ? entry.difficulty : entry.type
    const isSaved = 'difficulty' in entry ? activity.savedChallenges.includes(entry.id) : activity.savedOpportunities.includes(entry.id)
    const terms = ['name' in entry ? entry.name : entry.title, entry.description, company, ...entry.skills, key, ...('areas' in entry ? entry.areas : [])]
    return (!search || terms.join(' ').toLowerCase().includes(search))
      && (!category || category === key) && (!skill || entry.skills.includes(skill))
      && (!savedOnly || isSaved) && (!careerOnly || ('career' in entry && entry.career === career))
  })

  function clear() {
    setQuery('')
    setCategory('')
    setSkill('')
    setSavedOnly(false)
    setCareerOnly(false)
  }

  return <div className="industry-directory">
    <header className="industry-directory-heading"><p className="industry-row-label">Industry Hub · Demo catalog</p><h1>{titles[kind]}</h1><p>{descriptions[kind]}</p></header>
    <div className="industry-filters" role="search" aria-label={'Filter ' + titles[kind].toLowerCase()}>
      <label className="industry-filter industry-filter-search">Search {kind}<input type="search" value={query} placeholder="Name, topic, or skill" onChange={event => setQuery(event.currentTarget.value)} /></label>
      <Filter label={kind === 'companies' ? 'Industry category' : kind === 'challenges' ? 'Difficulty' : 'Opportunity type'} value={category} options={categories} onChange={setCategory} />
      <Filter label="Skill" value={skill} options={skills} onChange={setSkill} />
      {kind !== 'companies' && <label className="industry-filter-check"><input type="checkbox" checked={savedOnly} onChange={event => setSavedOnly(event.currentTarget.checked)} />Saved only</label>}
      {kind === 'opportunities' && <label className="industry-filter-check"><input type="checkbox" checked={careerOnly} onChange={event => setCareerOnly(event.currentTarget.checked)} />Matches my career interest</label>}
      {(query || category || skill || savedOnly || careerOnly) && <button type="button" className="industry-filter-reset" onClick={clear}>Clear filters</button>}
    </div>
    <section aria-label="Directory results">
      <h2 className="sr-only">Results</h2>
      <p role="status" className="industry-directory-count">{matches.length} {matches.length === 1 ? 'result' : 'results'}</p>
      {!matches.length ? <p className="industry-directory-empty">No listings match these filters. Try another search or clear your filters.</p> :
        <ul className="industry-directory-list" role="list">{matches.map(entry => {
          if ('mark' in entry) {
            const records = challenges.filter(item => item.companyId === entry.id).length
            const openings = opportunities.filter(item => item.companyId === entry.id).length
            return <Row key={entry.id} mark={entry.mark} category={entry.category + ' · Sample company'} title={entry.name} description={entry.description} skills={entry.skills}
              meta={<><p>{entry.areas.join(' · ')}</p><p>{records} {records === 1 ? 'challenge' : 'challenges'} · {openings} {openings === 1 ? 'opportunity' : 'opportunities'}</p></>}>
              <button className="button button-secondary compact" type="button" onClick={() => onNavigate('companies/' + entry.id)} aria-label={'View company: ' + entry.name}>View company <ArrowRight size={15} aria-hidden="true" /></button>
            </Row>
          }
          const company = findCompany(entry.companyId)?.name ?? 'Sample organization'
          const isChallenge = 'difficulty' in entry
          const saveAction = isChallenge ? 'savedChallenges' : 'savedOpportunities'
          const selected = activity[saveAction].includes(entry.id)
          const status = isChallenge
            ? activity.joinedChallenges.includes(entry.id) ? 'Joined in demo' : 'Open in demo'
            : activity.registrations.includes(entry.id) ? (entry.action === 'Apply' ? 'Demo application recorded' : 'Demo registration recorded') : 'Sample listing'
          return <Row key={entry.id} mark={isChallenge ? <Flag size={21} /> : <BriefcaseBusiness size={21} />} category={(isChallenge ? company : entry.type + ' · ' + company)} title={entry.title} description={entry.description} skills={entry.skills}
            meta={<><span className="industry-status">{status}</span><p>{isChallenge ? entry.difficulty + ' · ' + entry.hours : <>{entry.location} · {entry.dateLabel} <time dateTime={entry.date}>{formatIndustryDate(entry.date)}</time></>}</p></>}>
            <button className="button button-secondary compact" type="button" onClick={() => onNavigate(kind + '/' + entry.id)} aria-label={'View details: ' + entry.title}>View details <ArrowRight size={15} aria-hidden="true" /></button>
            <SaveButton label={'Save ' + entry.title} selected={selected} onClick={() => onAction(saveAction, entry.id)} />
          </Row>
        })}</ul>}
    </section>
  </div>
}

function DetailHeader({ title, eyebrow, onBack, mark }: { title: string; eyebrow: string; onBack: () => void; mark?: string }) {
  return <header className="industry-directory-heading industry-detail-heading">
    <button type="button" className="industry-back" onClick={onBack}><ArrowLeft size={16} aria-hidden="true" /> Back to directory</button>
    <p className="industry-row-label">{eyebrow}</p>
    <div>{mark && <span className="industry-logo" aria-hidden="true">{mark}</span>}<h1>{title}</h1></div>
  </header>
}

function Details({ title, children }: { title: string; children: ReactNode }) {
  return <div className="industry-dialog-section"><h2>{title}</h2>{children}</div>
}

function BulletDetails({ title, items }: { title: string; items: string[] }) {
  return <Details title={title}><ul>{items.map(item => <li key={item}>{item}</li>)}</ul></Details>
}

function CompanyDetail({ company, onNavigate }: { company: Company; onNavigate: Props['onNavigate'] }) {
  const briefs = challenges.filter(challenge => challenge.companyId === company.id)
  const openings = opportunities.filter(opportunity => opportunity.companyId === company.id)
  return <article className="industry-directory">
    <DetailHeader title={company.name} eyebrow={'Sample company · ' + company.category} mark={company.mark} onBack={() => onNavigate('companies')} />
    <div className="industry-detail-body">
      <p>{company.overview}</p>
      <BulletDetails title="Areas of work" items={company.areas} />
      <Details title="Relevant skills"><Tags values={company.skills} /></Details>
      <Details title="Industry challenges">
        {briefs.length ? <ul>{briefs.map(item => <li key={item.id}><button type="button" onClick={() => onNavigate('challenges/' + item.id)}>{item.title}</button></li>)}</ul> : <p>There are no sample challenges from this company.</p>}
      </Details>
      <Details title="Opportunities">
        {openings.length ? <ul>{openings.map(item => <li key={item.id}><button type="button" onClick={() => onNavigate('opportunities/' + item.id)}>{item.title}</button></li>)}</ul> : <p>There are no sample opportunities from this company.</p>}
      </Details>
    </div>
  </article>
}

function ChallengeDetail({ challenge, activity, onNavigate, onAction, onOpenProject, onOpenRoadmap, onAskMentor }: Props & { challenge: Challenge }) {
  const [review, setReview] = useState(false)
  const challengeAction = useRef<HTMLButtonElement>(null)
  const joined = activity.joinedChallenges.includes(challenge.id)
  const company = findCompany(challenge.companyId)
  return <article className="industry-directory">
    <DetailHeader title={challenge.title} eyebrow={'Demo challenge · ' + (company?.name ?? 'Sample company')} onBack={() => onNavigate('challenges')} />
    <div className="industry-detail-body">
      <p>{challenge.description}</p>
      <dl className="industry-dialog-details"><div><dt>Difficulty</dt><dd>{challenge.difficulty}</dd></div><div><dt>Estimated effort</dt><dd>{challenge.hours}</dd></div><div><dt>Participation</dt><dd>{joined ? 'Joined in demo' : 'Not joined'}</dd></div></dl>
      <Details title="Relevant skills"><Tags values={challenge.skills} /><button type="button" onClick={onOpenRoadmap}>Compare skills in Career Roadmap</button></Details>
      <BulletDetails title="Deliverables" items={challenge.deliverables} />
      <BulletDetails title="Submission requirements" items={challenge.requirements} />
      <BulletDetails title="Evaluation criteria" items={challenge.evaluation} />
      <Details title="Related Mini-Project"><p>{challenge.handoff}</p><p>Use the related project to practice. Project submissions stay in the Mini-Projects demo.</p></Details>
      <div className="industry-directory-actions">
        {joined ? <button className="button button-primary compact" type="button" ref={challengeAction} onClick={() => onOpenProject(challenge.projectId)}>Open related Mini-Project <ArrowRight size={15} aria-hidden="true" /></button> : !review && <button className="button button-primary compact" type="button" ref={challengeAction} onClick={() => setReview(true)}>Join demo challenge</button>}
        <SaveButton label={'Save ' + challenge.title} selected={activity.savedChallenges.includes(challenge.id)} onClick={() => onAction('savedChallenges', challenge.id)} />
        <button className="button button-secondary compact" type="button" onClick={() => onAskMentor('Help me prepare for this sample industry challenge: ' + challenge.title + '.')}>Ask AI Mentor</button>
        {company && <button className="button button-secondary compact" type="button" onClick={() => onNavigate('companies/' + company.id)}>View sample company</button>}
      </div>
      {review && !joined && <section className="industry-apply-note" aria-label="Review participation">
        <p>Joining records your participation in this browser. The sample company receives nothing.</p>
        <div className="industry-directory-actions"><button className="button button-primary compact" type="button" autoFocus onClick={() => { onAction('joinedChallenges', challenge.id); setReview(false); requestAnimationFrame(() => challengeAction.current?.focus()) }}>Confirm demo participation</button><button className="button button-secondary compact" type="button" onClick={() => { setReview(false); requestAnimationFrame(() => challengeAction.current?.focus()) }}>Cancel</button></div>
      </section>}
      <p className="sr-only" role="status">{joined ? 'Demo challenge participation saved.' : ''}</p>
    </div>
  </article>
}

function OpportunityDetail({ opportunity, activity, career, onNavigate, onAction, onOpenRoadmap, onAskMentor }: Props & { opportunity: Opportunity }) {
  const [review, setReview] = useState(false)
  const applicationAction = useRef<HTMLButtonElement>(null)
  const savedNotice = useRef<HTMLParagraphElement>(null)
  const recorded = activity.registrations.includes(opportunity.id)
  const registration = opportunity.action === 'Register'
  const company = findCompany(opportunity.companyId)
  const challenge = challenges.find(item => item.id === opportunity.challengeId)
  return <article className="industry-directory">
    <DetailHeader title={opportunity.title} eyebrow={'Sample ' + opportunity.type.toLowerCase() + ' · ' + (company?.name ?? 'Sample organization')} onBack={() => onNavigate('opportunities')} />
    <div className="industry-detail-body">
      <p>{opportunity.description}</p>
      <dl className="industry-dialog-details">
        <div><dt>Location</dt><dd>{opportunity.location}</dd></div><div><dt>Duration</dt><dd>{opportunity.duration}</dd></div>
        <div><dt>{opportunity.dateLabel}</dt><dd><time dateTime={opportunity.date}>{formatIndustryDate(opportunity.date)}</time></dd></div>
        <div><dt>Eligibility</dt><dd>{opportunity.eligibility}</dd></div><div><dt>Career interest</dt><dd>{opportunity.career}{career === opportunity.career ? ' · Matches your target' : ''}</dd></div>
      </dl>
      <Details title="Relevant skills"><Tags values={opportunity.skills} /><button type="button" onClick={onOpenRoadmap}>Compare skills in Career Roadmap</button></Details>
      {challenge && <Details title="Related challenge"><button type="button" onClick={() => onNavigate('challenges/' + challenge.id)}>{challenge.title}</button></Details>}
      <div className="industry-directory-actions">
        {!recorded && !review && <button className="button button-primary compact" type="button" ref={applicationAction} onClick={() => setReview(true)}>{registration ? 'Start demo registration' : 'Start demo application'}</button>}
        <SaveButton label={'Save ' + opportunity.title} selected={activity.savedOpportunities.includes(opportunity.id)} onClick={() => onAction('savedOpportunities', opportunity.id)} />
        <button className="button button-secondary compact" type="button" onClick={() => onAskMentor('Help me prepare for this sample opportunity: ' + opportunity.title + '.')}>Ask AI Mentor</button>
        {company && <button className="button button-secondary compact" type="button" onClick={() => onNavigate('companies/' + company.id)}>View sample company</button>}
      </div>
      {review && !recorded && <section className="industry-apply-note" aria-label={registration ? 'Review registration' : 'Review application'}>
        <p>{registration ? 'This demo records your interest locally. It does not reserve a place.' : 'This demo records your interest locally. It does not send a real application.'} No Passport information is shared.</p>
        <div className="industry-directory-actions"><button className="button button-primary compact" type="button" autoFocus onClick={() => { onAction('registrations', opportunity.id); setReview(false); requestAnimationFrame(() => savedNotice.current?.focus()) }}>{registration ? 'Confirm demo registration' : 'Confirm demo application'}</button><button className="button button-secondary compact" type="button" onClick={() => { setReview(false); requestAnimationFrame(() => applicationAction.current?.focus()) }}>Cancel</button></div>
      </section>}
      {recorded && <p className="industry-apply-note" role="status" ref={savedNotice} tabIndex={-1}>{registration ? 'Demo registration recorded in this browser only.' : 'Demo application recorded in this browser only.'}</p>}
    </div>
  </article>
}

export function IndustryDirectories(props: Props) {
  const { kind, id, onNavigate } = props
  if (!id) return <DirectoryList key={kind} {...props} />
  if (kind === 'companies') {
    const company = companies.find(item => item.id === id)
    if (company) return <CompanyDetail key={id} company={company} onNavigate={onNavigate} />
  } else if (kind === 'challenges') {
    const challenge = challenges.find(item => item.id === id)
    if (challenge) return <ChallengeDetail key={id} {...props} challenge={challenge} />
  } else {
    const opportunity = opportunities.find(item => item.id === id)
    if (opportunity) return <OpportunityDetail key={id} {...props} opportunity={opportunity} />
  }
  return <div className="industry-directory"><DetailHeader title="Listing unavailable" eyebrow="Industry Hub" onBack={() => onNavigate(kind)} /><p>Choose another listing from the demo directory.</p></div>
}

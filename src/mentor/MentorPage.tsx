import { ArrowUp, BookOpen, Ellipsis, FolderKanban, Paperclip, Plus, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { flushSync } from 'react-dom'
import { PrototypeFigure } from '../components/ProjectShowcase'
import { project } from '../dashboard/data'
import { courseName, weeklyMinutes, type PlannerData } from '../planner/planner-data'
import type { workspaceStudent } from '../dashboard/demo-summary'
import { useUnsavedDraft } from '../workspace/unsaved-draft'
import { MentorMascot, type MascotState } from './MentorMascot'
import { answerPrompt, type MentorMode } from './mentor-engine'
import { loadConversations, modes, persistConversations, type Conversation, type MentorHandoff, type MentorTurn } from './mentor-history'
import './mentor.css'

const prompts: { mode: MentorMode; text: string }[] = [
  { mode: 'tutor', text: 'Help me understand relational database normalization.' },
  { mode: 'career', text: 'What should I learn next to become a frontend developer?' },
  { mode: 'project', text: 'Connect my current coursework to a practical project.' },
  { mode: 'learning', text: 'Help me prepare for my upcoming DBMS assignment.' },
]

function MessageTime({ value }: { value: number }) {
  const date = new Date(value)
  return <time dateTime={date.toISOString()}>{new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(date)}</time>
}

function StudentContext({ careerTarget, student, planner }: { careerTarget: string; student: ReturnType<typeof workspaceStudent>; planner: PlannerData }) {
  const assignment = [...planner.assignments].filter(item => !item.completed).sort((left, right) => left.date.localeCompare(right.date))[0]
  return (
    <details className="mentor-disclosure">
      <summary><BookOpen size={16} aria-hidden="true" /> Learning context</summary>
      <dl className="mentor-context">
        <div><dt>Student</dt><dd>{student.name} · {student.institution}</dd><dd>{student.department} · {student.semester}</dd></div>
        <div><dt>Courses</dt><dd>{planner.courses.map(course => course.name).join(', ') || 'No courses recorded'}</dd></div>
        <div><dt>Developing skills</dt><dd>JavaScript, SQL, problem-solving, UI design</dd></div>
        <div><dt>Active project</dt><dd>{project.name}</dd></div>
        <div><dt>Target career</dt><dd>{careerTarget}</dd></div>
        <div><dt>Study time</dt><dd>{weeklyMinutes / 60} planned study hours per week</dd></div>
        <div><dt>Upcoming work</dt><dd>{assignment ? assignment.title + ' · ' + courseName(planner.courses, assignment.courseId) : 'No open assignments'}</dd></div>
      </dl>
    </details>
  )
}

function MessagePair({ turn, onComplete, onProject, onOpenProject }: { turn: MentorTurn; onComplete: () => void; onProject: () => void; onOpenProject: (id: string) => void }) {
  const response = turn.answeredAt === undefined ? null : answerPrompt(turn.prompt, turn.mode)
  return (
    <>
      <article className="mentor-user-message" aria-label="Your message">
        <header>You <MessageTime value={turn.sentAt} /></header>
        <p>{turn.prompt}</p>
      </article>
      {response && turn.answeredAt !== undefined && (
        <article className="mentor-answer" aria-label="Mentor response">
          <header>Skillowave Mentor <MessageTime value={turn.answeredAt} /></header>
          <h2>{response.heading}</h2>
          <p>{response.intro}</p>
          {response.steps && <ol>{response.steps.map(step => <li key={step}>{step}</li>)}</ol>}
          {response.code && <pre><code>{response.code}</code></pre>}
          {response.next && <p className="mentor-next"><strong>Try this</strong> {response.next}</p>}
          <div className="mentor-answer-actions">
            {response.next && (
              <button type="button" className="button button-secondary compact" disabled={turn.completed} onClick={onComplete}>
                {turn.completed ? 'Practice completed' : 'Mark practice complete'}
              </button>
            )}
            {response.projectId && (
              <button type="button" className="button button-secondary compact" onClick={() => {
                if (response.projectId) onOpenProject(response.projectId)
              }}>Open recommended Mini-Project</button>
            )}
            {response.project && (
              <button type="button" className="button button-secondary compact" onClick={onProject}>
                <FolderKanban size={16} aria-hidden="true" /> Open campus project preview
              </button>
            )}
          </div>
        </article>
      )}
    </>
  )
}

export function MentorPage({ handoff, onOpenPassport, careerTarget, student, planner, visible, onOpenProject }: { student: ReturnType<typeof workspaceStudent>; planner: PlannerData; visible: boolean; onOpenProject: (id: string) => void; careerTarget: string; handoff: MentorHandoff | null; onOpenPassport: () => void }) {
  const [history, setHistory] = useState(loadConversations)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [mode, setMode] = useState<MentorMode>('tutor')
  const [draft, setDraft] = useState('')
  useUnsavedDraft(visible && !!draft.trim())
  const [focused, setFocused] = useState(false)
  const [pending, setPending] = useState<string | null>(null)
  const [replyTo, setReplyTo] = useState<string | null>(null)
  const [reaction, setReaction] = useState<'responding' | 'success' | null>(null)
  const [notice, setNotice] = useState('')
  const [historyOpen, setHistoryOpen] = useState(() => window.matchMedia('(min-width: 901px)').matches)
  const [operation, setOperation] = useState<'rename' | 'delete' | null>(null)
  const [title, setTitle] = useState('')
  const replyTimer = useRef<number | undefined>(undefined)
  const reactionTimer = useRef<number | undefined>(undefined)
  const composer = useRef<HTMLTextAreaElement>(null)
  const timeline = useRef<HTMLDivElement>(null)
  const manager = useRef<HTMLDialogElement>(null)
  const projectPreview = useRef<HTMLDialogElement>(null)
  const newButton = useRef<HTMLButtonElement>(null)

  const active = history.find(entry => entry.id === activeId)
  const latestTurn = active?.turns.at(-1)
  const thinking = pending !== null && pending === activeId
  const mascotState: MascotState = thinking ? 'thinking' : reaction ?? (focused ? draft.trim() ? 'typing' : 'attention' : 'idle')

  useEffect(() => persistConversations(history), [history])
  useEffect(() => () => {
    window.clearTimeout(replyTimer.current)
    window.clearTimeout(reactionTimer.current)
  }, [])
  useEffect(() => {
    const log = timeline.current
    const last = log?.lastElementChild
    if (log && last) log.scrollTop = thinking ? log.scrollHeight : log.scrollTop + last.getBoundingClientRect().top - log.getBoundingClientRect().top - 8
  }, [activeId, latestTurn?.id, latestTurn?.answeredAt, thinking])
  useEffect(() => {
    if (!handoff) return
    if (draft.trim() && draft !== handoff.prompt && !window.confirm('Replace the unsent Mentor draft with this prompt?')) return
    setActiveId(null)
    setDraft(handoff.prompt)
    setMode(handoff.mode ?? 'learning')
    setReaction(null)
    setNotice('A contextual prompt is ready to review.')
  }, [handoff])

  function reactBriefly(next: 'responding' | 'success') {
    window.clearTimeout(reactionTimer.current)
    setReaction(next)
    reactionTimer.current = window.setTimeout(() => setReaction(null), 1150)
  }

  function switchConversation(entry?: Conversation) {
    if (draft.trim() && !window.confirm('Discard the unsent Mentor draft?')) return
    setActiveId(entry?.id ?? null)
    setDraft('')
    setReaction(null)
    setNotice(entry ? 'Opened ' + entry.title + '.' : 'New conversation ready.')
    if (entry) setMode(entry.turns.at(-1)?.mode ?? 'tutor')
    requestAnimationFrame(() => composer.current?.focus())
  }

  function send(raw: string, selectedMode = mode) {
    const prompt = raw.trim()
    if (!prompt || pending || replyTimer.current !== undefined) return
    const conversationId = activeId ?? crypto.randomUUID()
    const id = crypto.randomUUID()
    const turn: MentorTurn = { id, prompt, mode: selectedMode, sentAt: Date.now() }
    const firstLine = prompt.split(/\s+/).join(' ')
    const entry: Conversation = { id: conversationId, title: firstLine.length > 44 ? firstLine.slice(0, 43).trimEnd() + '…' : firstLine, turns: [turn] }
    setHistory(previous => [active ? { ...active, turns: [...active.turns, turn] } : entry, ...previous.filter(item => item.id !== conversationId)])
    setActiveId(conversationId)
    setMode(selectedMode)
    setDraft('')
    setReaction(null)
    setPending(conversationId)
    setNotice('')
    replyTimer.current = window.setTimeout(() => {
      replyTimer.current = undefined
      setHistory(previous => previous.map(item => item.id === conversationId
        ? { ...item, turns: item.turns.map(value => value.id === id ? { ...value, answeredAt: Date.now() } : value) }
        : item))
      setPending(null)
      setReplyTo(conversationId)
    }, 850)
    requestAnimationFrame(() => composer.current?.focus())
  }

  useEffect(() => {
    if (!replyTo) return
    if (replyTo === activeId) {
      reactBriefly('responding')
      setNotice('A sample mentor response is ready.')
    }
    setReplyTo(null)
  }, [activeId, replyTo])

  function onComposerKey(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
    event.preventDefault()
    send(draft)
  }

  function completeTurn(turnId: string) {
    setHistory(previous => previous.map(entry => entry.id === activeId
      ? { ...entry, turns: entry.turns.map(turn => turn.id === turnId ? { ...turn, completed: true } : turn) }
      : entry))
    reactBriefly('success')
    setNotice('Practice marked complete.')
  }

  function manage(kind: 'rename' | 'delete') {
    if (!active) return
    flushSync(() => { setTitle(active.title); setOperation(kind) })
    manager.current?.showModal()
  }

  function applyOperation(event: FormEvent) {
    event.preventDefault()
    if (!active) return
    if (operation === 'rename') {
      if (!title.trim()) return
      setHistory(previous => previous.map(entry => entry.id === active.id ? { ...entry, title: title.trim() } : entry))
      setNotice('Conversation renamed.')
    } else if (operation === 'delete') {
      if (pending === active.id) {
        window.clearTimeout(replyTimer.current)
        replyTimer.current = undefined
        setPending(null)
      }
      setHistory(previous => previous.filter(entry => entry.id !== active.id))
      setActiveId(null)
      setDraft('')
      setReaction(null)
      setNotice('Conversation deleted.')
      requestAnimationFrame(() => newButton.current?.focus())
    }
    manager.current?.close()
  }

  return (
    <div className="mentor-page">
      <aside className="mentor-rail" aria-label="Mentor history and context">
        <button ref={newButton} type="button" className="button button-secondary compact mentor-new" onClick={() => switchConversation()}>
          <Plus size={17} aria-hidden="true" /> New conversation
        </button>
        <details className="mentor-disclosure" open={historyOpen} onToggle={event => setHistoryOpen(event.currentTarget.open)}>
          <summary>Recent conversations</summary>
          {history.length ? (
            <ul role="list" className="mentor-history">
              {history.map(entry => (
                <li key={entry.id}><button type="button" aria-current={activeId === entry.id ? 'true' : undefined} onClick={() => switchConversation(entry)}>{entry.title}</button></li>
              ))}
            </ul>
          ) : <p className="mentor-rail-note">Conversations will appear here after your first message.</p>}
        </details>
        <StudentContext careerTarget={careerTarget} student={student} planner={planner} />
        <button type="button" className="button button-secondary compact mentor-new" onClick={onOpenPassport}>Open Career Passport</button>
      </aside>
      <section className="mentor-work" aria-labelledby="mentor-heading">
        <div className={active ? 'mentor-intro mentor-active' : 'mentor-intro'}>
          <MentorMascot state={mascotState} compact={!!active} />
          <div>
            <p className="mentor-kicker">Skillowave AI Mentor · Scripted demo</p>
            <h1 id="mentor-heading">{active?.title ?? 'How can I help you today?'}</h1>
            {active ? (
              <div className="mentor-thread-actions">
                <button type="button" onClick={() => manage('rename')}><Ellipsis size={16} aria-hidden="true" /> Rename conversation</button>
                <button type="button" onClick={() => manage('delete')}>Delete conversation</button>
              </div>
            ) : null}
          </div>
        </div>
        {active && (
          <div tabIndex={0} role="region" aria-label="Conversation history" className="mentor-timeline" ref={timeline}>
            {active.turns.map(turn => (
              <MessagePair key={turn.id} turn={turn} onComplete={() => completeTurn(turn.id)} onProject={() => projectPreview.current?.showModal()} onOpenProject={onOpenProject} />
            ))}
          </div>
        )}
        <p className={thinking ? 'mentor-thinking' : 'sr-only'} role="status">
          {thinking ? <><span aria-hidden="true" className="mentor-thinking-dot" />Thinking…</> : pending ? 'A reply is being prepared in another conversation.' : notice}
        </p>
        <form className="mentor-composer" onSubmit={event => { event.preventDefault(); send(draft) }}>
          <div className="mentor-mode">
            <label htmlFor="mentor-mode">Mentor mode</label>
            <select id="mentor-mode" value={mode} onChange={event => setMode(event.currentTarget.value as MentorMode)}>
              {modes.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </div>
          <label className="sr-only" htmlFor="mentor-composer-text">Message to the mentor</label>
          <textarea ref={composer} id="mentor-composer-text" rows={3} maxLength={2000} value={draft}
            placeholder="Ask about your courses, projects, or career goals..."
            onChange={event => setDraft(event.currentTarget.value)} onKeyDown={onComposerKey}
            onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} />
          <div className="mentor-composer-actions">
            <button type="button" className="mentor-attachment" onClick={() => setNotice('Attachments are a preview. File uploads are unavailable in this demo.')}>
              <Paperclip size={17} aria-hidden="true" /> Attachments demo
            </button>
            <button type="submit" className="mentor-send" aria-label="Send message" disabled={!draft.trim() || pending !== null}>
              <ArrowUp size={20} aria-hidden="true" />
            </button>
          </div>
        </form>
        {notice.startsWith('Attachments') && <p className="mentor-visible-notice">{notice}</p>}
        {!active && (
          <ul className="mentor-prompts" role="list" aria-label="Suggested prompts">
            {prompts.map(prompt => <li key={prompt.mode}><button type="button" disabled={pending !== null} onClick={() => send(prompt.text, prompt.mode)}>{prompt.text}</button></li>)}
          </ul>
        )}
        <p className="mentor-footnote">Scripted responses use Maya’s fictional profile. Conversation history stays in this browser.</p>
      </section>
      <dialog ref={manager} className="mentor-dialog" aria-labelledby="mentor-manager-title">
        <h2 id="mentor-manager-title">{operation === 'rename' ? 'Rename conversation' : 'Delete conversation?'}</h2>
        <form onSubmit={applyOperation}>
          {operation === 'rename' ? (
            <label>Conversation title<input required maxLength={80} value={title} onChange={event => setTitle(event.target.value)} /></label>
          ) : <p>This removes the conversation from this browser.</p>}
          <div className="mentor-dialog-actions">
            <button type="button" className="button button-secondary compact" onClick={() => manager.current?.close()}>Cancel</button>
            <button type="submit" className="button button-primary compact" disabled={operation === 'rename' && !title.trim()}>
              {operation === 'rename' ? 'Save title' : 'Delete conversation'}
            </button>
          </div>
        </form>
      </dialog>
      <dialog ref={projectPreview} className="mentor-dialog" aria-labelledby="mentor-project-title">
        <h2 id="mentor-project-title">{project.name}</h2>
        <p>{project.objective}</p>
        <PrototypeFigure />
        <p><strong>Next deliverable:</strong> {project.deliverable}.</p>
        <form method="dialog" className="mentor-dialog-actions">
          <button className="button button-primary compact"><X size={16} aria-hidden="true" /> Close preview</button>
        </form>
      </dialog>
    </div>
  )
}

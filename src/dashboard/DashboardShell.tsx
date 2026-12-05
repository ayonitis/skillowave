import {
  Bell, BookOpen, BriefcaseBusiness, CalendarDays, ChevronDown, ChevronRight, Compass, FolderKanban, Inbox,
  LayoutDashboard, Menu, MessagesSquare, Search, Settings, UserRound, X,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { workspacePages, type WorkspacePage } from './data'
import type { workspaceStudent } from './demo-summary'
import './dashboard-shell.css'

const pageIcons: Record<WorkspacePage, LucideIcon> = {
  dashboard: LayoutDashboard,
  planner: CalendarDays,
  mentor: MessagesSquare,
  projects: FolderKanban,
  roadmap: Compass,
  passport: BookOpen,
  portfolio: UserRound,
  jobs: BriefcaseBusiness,
  invitations: Inbox,
  settings: Settings,
}

type NavigationProps = { page: WorkspacePage; onNavigate: (page: WorkspacePage) => void }
type Panel = 'search' | 'notifications' | 'profile'

function Sidebar({ page, onNavigate, onClose, student }: NavigationProps & { onClose?: () => void; student: ReturnType<typeof workspaceStudent> }) {
  return (
    <>
      <div className="workspace-sidebar-heading">
        <a className="workspace-brand" href={import.meta.env.BASE_URL}>
          <img src={import.meta.env.BASE_URL + 'skillowave.svg'} width="36" height="36" alt="" />
          Skillowave
        </a>
        {onClose && (
          <button className="workspace-icon-button" type="button" aria-label="Close workspace navigation" onClick={onClose} autoFocus>
            <X size={20} aria-hidden="true" />
          </button>
        )}
      </div>
      <nav className="workspace-nav" aria-label="Student workspace">
        <p>Workspace</p>
        <ul>
          {workspacePages.map(({ id, label }) => {
            const Icon = pageIcons[id]
            return (
              <li key={id}>
                <button type="button" aria-current={page === id ? 'page' : undefined} onClick={() => onNavigate(id)}>
                  <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
                  <span>{label}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </nav>
      <div className="workspace-sidebar-student">
        <span className="workspace-avatar" aria-hidden="true">{student.initials}</span>
        <span><strong>{student.name}</strong><small>{student.department}</small></span>
      </div>
    </>
  )
}

export function DashboardShell({ children, page, onNavigate, student, notifications, onSignOut }: NavigationProps & { children: ReactNode; onSignOut: () => void; student: ReturnType<typeof workspaceStudent>; notifications: { id: string; title: string; detail: string }[] }) {
  const [panel, setPanel] = useState<Panel | null>(null)
  const [query, setQuery] = useState('')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const drawer = useRef<HTMLDialogElement>(null)
  const controls = useRef<HTMLDivElement>(null)
  const panelTrigger = useRef<HTMLButtonElement>(null)
  const searchField = useRef<HTMLInputElement>(null)
  const main = useRef<HTMLElement>(null)
  const label = workspacePages.find(item => item.id === page)?.label ?? 'Dashboard'
  const searchResults = workspacePages.filter(item => item.label.toLowerCase().includes(query.trim().toLowerCase()))

  useEffect(() => {
    if (!panel) return
    if (panel === 'search') searchField.current?.focus()

    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !controls.current?.contains(event.target)) setPanel(null)
    }

    function dismissOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        setPanel(null)
        panelTrigger.current?.focus()
      }
    }

    document.addEventListener('pointerdown', dismissOutside)
    document.addEventListener('keydown', dismissOnEscape)
    return () => {
      document.removeEventListener('pointerdown', dismissOutside)
      document.removeEventListener('keydown', dismissOnEscape)
    }
  }, [panel])

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 761px)')
    function closeDesktopDrawer(event: MediaQueryListEvent) {
      if (event.matches && drawer.current?.open) drawer.current.close()
    }
    desktop.addEventListener('change', closeDesktopDrawer)
    return () => desktop.removeEventListener('change', closeDesktopDrawer)
  }, [])

  function togglePanel(nextPanel: Panel, trigger: HTMLButtonElement) {
    panelTrigger.current = trigger
    if (nextPanel === 'search') setQuery('')
    setPanel(panel === nextPanel ? null : nextPanel)
  }

  function navigate(nextPage: WorkspacePage) {
    setPanel(null)
    drawer.current?.close()
    onNavigate(nextPage)
    requestAnimationFrame(() => main.current?.focus({ preventScroll: true }))
  }

  function openDrawer() {
    setPanel(null)
    drawer.current?.showModal()
    setDrawerOpen(true)
  }

  return (
    <div className="workspace-shell">
      <a className="skip-link" href="#workspace-main">Skip to dashboard content</a>
      <aside className="workspace-sidebar">
        <Sidebar student={student} page={page} onNavigate={navigate} />
      </aside>
      <dialog className="workspace-drawer" ref={drawer} id="workspace-drawer" aria-label="Workspace navigation"
        onClose={() => setDrawerOpen(false)}
        onClick={event => {
          if (event.target === event.currentTarget) drawer.current?.close()
        }}>
        <div className="workspace-drawer-inner">
          <Sidebar student={student} page={page} onNavigate={navigate} onClose={() => drawer.current?.close()} />
        </div>
      </dialog>
      <div className="workspace-column">
        <header className="workspace-topbar">
          <div className="workspace-location">
            <button className="workspace-icon-button workspace-drawer-trigger" type="button" aria-label="Open workspace navigation"
              aria-haspopup="dialog" aria-expanded={drawerOpen} aria-controls="workspace-drawer" onClick={openDrawer}>
              <Menu size={21} aria-hidden="true" />
            </button>
            <div className="workspace-breadcrumb" aria-label="Current page">
              <span>Workspace</span><ChevronRight size={14} aria-hidden="true" /><strong>{label}</strong>
            </div>
          </div>
          <div className="workspace-top-controls" ref={controls} onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) setPanel(null)
          }}>
            <button className="workspace-icon-button workspace-search-trigger" type="button" aria-label="Search workspace"
              aria-expanded={panel === 'search'} aria-controls={panel === 'search' ? 'workspace-search-panel' : undefined}
              onClick={event => togglePanel('search', event.currentTarget)}>
              <Search size={19} aria-hidden="true" /><span>Search workspace</span>
            </button>
            {panel === 'search' && (
              <section className="workspace-panel" id="workspace-search-panel" aria-label="Search workspace pages">
                <label htmlFor="workspace-search-field">Find a workspace page</label>
                <input ref={searchField} id="workspace-search-field" type="search" value={query} placeholder="Search pages"
                  onChange={event => setQuery(event.target.value)} />
                {searchResults.length ? (
                  <ul className="workspace-search-results">
                    {searchResults.map(result => (
                      <li key={result.id}><button type="button" onClick={() => navigate(result.id)}>{result.label}<ChevronRight size={15} aria-hidden="true" /></button></li>
                    ))}
                  </ul>
                ) : <p role="status">No pages match your search.</p>}
              </section>
            )}
            <button className="workspace-icon-button" type="button" aria-label="Notifications"
              aria-expanded={panel === 'notifications'} aria-controls={panel === 'notifications' ? 'workspace-notifications-panel' : undefined}
              onClick={event => togglePanel('notifications', event.currentTarget)}>
              <Bell size={19} aria-hidden="true" />
            </button>
            {panel === 'notifications' && (
              <section className="workspace-panel" id="workspace-notifications-panel" aria-labelledby="workspace-notifications-title">
                <h2 id="workspace-notifications-title">Notifications</h2>
                <p>Sample updates for this workspace.</p>
                <ul className="workspace-notifications">
                  {!notifications.length && <li>No upcoming reminders in the sample week.</li>}
                  {notifications.map(({ id, title, detail }) => <li key={id}><strong>{title}</strong><span>{detail}</span></li>)}
                </ul>
              </section>
            )}
            <button className="workspace-icon-button workspace-profile-trigger" type="button" aria-label="Student profile"
              aria-expanded={panel === 'profile'} aria-controls={panel === 'profile' ? 'workspace-profile-panel' : undefined}
              onClick={event => togglePanel('profile', event.currentTarget)}>
              <span className="workspace-avatar" aria-hidden="true">{student.initials}</span>
              <ChevronDown size={14} aria-hidden="true" />
            </button>
            {panel === 'profile' && (
              <section className="workspace-panel workspace-profile-panel" id="workspace-profile-panel" aria-labelledby="workspace-profile-title">
                <h2 id="workspace-profile-title">{student.name}</h2>
                <p>{student.institution} · {student.department}</p>
                <p>{student.semester} · Demo student</p>
                <button type="button" onClick={() => navigate('settings')}>Settings</button>
                <button type="button" onClick={onSignOut}>Sign out</button>
                <a href={import.meta.env.BASE_URL}>Back to Skillowave home</a>
              </section>
            )}
          </div>
        </header>
        <main id="workspace-main" className="workspace-main" tabIndex={-1}>{children}</main>
      </div>
    </div>
  )
}

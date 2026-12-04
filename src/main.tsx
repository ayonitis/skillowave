import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { LandingPage } from './LandingPage'
import { DashboardPage } from './dashboard/DashboardPage'
import './styles.css'

const path = window.location.pathname.replace(/\/$/, '')
const workspaceRoute = path === import.meta.env.BASE_URL + 'planner' ? 'planner'
  : path === import.meta.env.BASE_URL + 'dashboard' ? 'dashboard' : null

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {workspaceRoute ? <DashboardPage initialPage={workspaceRoute} /> : <LandingPage />}
  </StrictMode>,
)

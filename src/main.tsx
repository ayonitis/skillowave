import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { LandingPage } from './LandingPage'
import { DashboardPage, workspacePageFromPath } from './dashboard/DashboardPage'
import './styles.css'

const workspaceRoute = workspacePageFromPath(window.location.pathname)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {workspaceRoute ? <DashboardPage initialPage={workspaceRoute} /> : <LandingPage />}
  </StrictMode>,
)

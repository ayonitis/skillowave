import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { LandingPage } from './LandingPage'
import { DashboardPage } from './dashboard/DashboardPage'
import './styles.css'

const dashboardPath = import.meta.env.BASE_URL + 'dashboard'
const isDashboard = [dashboardPath, dashboardPath + '/'].includes(window.location.pathname)
if (isDashboard) document.title = 'Student dashboard · Skillowave'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isDashboard ? <DashboardPage /> : <LandingPage />}
  </StrictMode>,
)

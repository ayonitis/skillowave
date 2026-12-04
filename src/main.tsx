import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { resolveApplication } from './App'
import './styles.css'

const app = resolveApplication()
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {app}
  </StrictMode>,
)

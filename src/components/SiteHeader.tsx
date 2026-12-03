import { Menu, X } from 'lucide-react'
import { useRef, useState } from 'react'

const links = [
  ['Home', '#home'],
  ['How It Works', '#how-it-works'],
  ['Features', '#features'],
  ['For Students', '#career-passport'],
]

export type AccountAction = 'Login' | 'Start building'

export function SiteHeader({ onAccountAction }: { onAccountAction: (action: AccountAction) => void }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)

  return (
    <header className="site-header" onKeyDown={(event) => {
      if (event.key === 'Escape' && menuOpen) {
        setMenuOpen(false)
        toggle.current?.focus()
      }
    }}>
      <div className="shell header-inner">
        <a className="wordmark" href="#home" onClick={() => setMenuOpen(false)}>
          <img src={import.meta.env.BASE_URL + 'skillowave.svg'} width="39" height="39" alt="" />
          Skillowave
        </a>
        <button className="menu-toggle" type="button" ref={toggle} aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen} aria-controls="primary-menu" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
        <div className="header-menu" id="primary-menu" data-open={menuOpen}>
          <nav aria-label="Main navigation" className="nav-links">
            {links.map(([label, target]) => (
              <a key={target} href={target} onClick={() => setMenuOpen(false)}>{label}</a>
            ))}
          </nav>
          <div className="account-actions">
            <a href="#account-preview" className="login-link" onClick={(event) => {
              event.preventDefault()
              onAccountAction('Login')
            }}>Login</a>
            <button className="button button-primary compact" type="button" onClick={() => onAccountAction('Start building')}>
              Start building
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

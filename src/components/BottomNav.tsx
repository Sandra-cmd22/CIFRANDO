import { History, Home, Search } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import './BottomNav.css'

const ICON = 20

export function BottomNav() {
  return (
    <nav className="glass-nav" aria-label="Navegação principal">
      <NavLink
        to="/"
        end
        className={({ isActive }) => `nav-btn${isActive ? ' active' : ''}`}
        aria-label="Início"
      >
        <Home size={ICON} strokeWidth={1.75} />
      </NavLink>
      <NavLink
        to="/busca"
        className={({ isActive }) => `nav-btn${isActive ? ' active' : ''}`}
        aria-label="Buscar"
      >
        <Search size={ICON} strokeWidth={1.75} />
      </NavLink>
      <NavLink
        to="/busca?recent=1"
        className={({ isActive }) => `nav-btn${isActive ? ' active' : ''}`}
        aria-label="Recentes"
        onClick={(e) => {
          if (window.location.pathname === '/busca') {
            e.preventDefault()
            window.dispatchEvent(new CustomEvent('cifrando:show-recent'))
          }
        }}
      >
        <History size={ICON} strokeWidth={1.75} />
      </NavLink>
    </nav>
  )
}
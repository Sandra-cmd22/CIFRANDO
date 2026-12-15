import { History, Home, Search } from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'
import './BottomNav.css'

const ICON = 22

export function BottomNav() {
  const { pathname, search } = useLocation()
  const onBusca = pathname === '/busca'
  const onRecent = onBusca && new URLSearchParams(search).get('recent') === '1'

  return (
    <nav className="glass-nav" aria-label="Navegação principal">
      <NavLink
        to="/"
        end
        className={({ isActive }) =>
          `nav-item${isActive ? ' nav-item--active' : ''}`
        }
      >
        <Home size={ICON} strokeWidth={1.75} aria-hidden />
        <span className="nav-item__label">Início</span>
      </NavLink>
      <NavLink
        to="/busca"
        className={() => `nav-item${onBusca && !onRecent ? ' nav-item--active' : ''}`}
      >
        <Search size={ICON} strokeWidth={1.75} aria-hidden />
        <span className="nav-item__label">Buscar</span>
      </NavLink>
      <NavLink
        to="/busca?recent=1"
        className={() => `nav-item${onRecent ? ' nav-item--active' : ''}`}
      >
        <History size={ICON} strokeWidth={1.75} aria-hidden />
        <span className="nav-item__label">Recentes</span>
      </NavLink>
    </nav>
  )
}
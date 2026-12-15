import { Outlet, useLocation } from 'react-router-dom'
import { useIsDesktop } from '../hooks/useMediaQuery'
import { BottomNav } from './BottomNav'
import { SiteHeader } from './SiteHeader'
import './SiteHeader.css'

export function Layout() {
  const { pathname } = useLocation()
  const isDesktop = useIsDesktop()
  const onChordPage = pathname.startsWith('/cifra/')
  const showMobileNav = !isDesktop && !onChordPage

  return (
    <div
      className={`layout-root${isDesktop ? ' layout-root--desktop' : ' layout-root--mobile'}${
        onChordPage ? ' layout-root--chord' : ''
      }`}
    >
      {isDesktop && <SiteHeader />}
      <main className="app-shell">
        <Outlet />
        {showMobileNav && <BottomNav />}
      </main>
    </div>
  )
}
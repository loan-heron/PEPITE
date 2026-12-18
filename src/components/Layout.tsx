import { useState } from 'react'
import { Outlet, ScrollRestoration } from 'react-router'
import { useMessagesRealtime, useUnreadCount } from '../features/messages/api'
import { Header } from './Header'
import s from './Layout.module.css'
import { Menu } from './Menu'
import { ToastProvider } from './ToastProvider'

/** Gabarit commun : en-tête, menu, contenu de la page. */
export function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const unread = useUnreadCount()
  useMessagesRealtime()

  return (
    <ToastProvider>
      <div className={s.app}>
        <a href="#contenu" className={s.skip}>
          Aller au contenu
        </a>
        <Header menuOpen={menuOpen} onOpenMenu={() => setMenuOpen(true)} unread={unread} />
        <main id="contenu" className={s.main}>
          <Outlet />
        </main>
        <Menu open={menuOpen} onClose={() => setMenuOpen(false)} unread={unread} />
      </div>
      <ScrollRestoration />
    </ToastProvider>
  )
}

import { Link } from 'react-router'
import burgerIcon from '../assets/icons/icon-burger.svg'
import logo from '../assets/images/logo-pepite.png'
import s from './Header.module.css'

type HeaderProps = {
  menuOpen: boolean
  onOpenMenu: () => void
  /** Nombre de messages non lus (pastille sur le bouton menu). */
  unread?: number
}

export function Header({ menuOpen, onOpenMenu, unread = 0 }: HeaderProps) {
  return (
    <header className={s.header}>
      <Link to="/" className={s.logo} aria-label="PÉPITE, retour à l’accueil">
        <img src={logo} alt="PÉPITE" width={154} height={29} />
      </Link>
      <button
        type="button"
        className={s.burger}
        onClick={onOpenMenu}
        aria-label={unread > 0 ? `Ouvrir le menu (${unread} message(s) non lu(s))` : 'Ouvrir le menu'}
        aria-haspopup="dialog"
        aria-expanded={menuOpen}
      >
        <img src={burgerIcon} alt="" width={28} height={24} />
        {unread > 0 && (
          <span className={s.badge} aria-hidden="true">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
    </header>
  )
}

import { useEffect, useRef } from 'react'
import { NavLink, useNavigate } from 'react-router'
import closeIcon from '../assets/icons/icon-close.svg'
import { useAuth } from '../features/auth/useAuth'
import { Button, ButtonLink } from './Button'
import s from './Menu.module.css'

type MenuProps = {
  open: boolean
  onClose: () => void
  unread?: number
}

/** Menu plein écran ouvert par le bouton burger. */
export function Menu({ open, onClose, unread = 0 }: MenuProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const { me, userId, signOut } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  const links = [
    { to: '/', label: 'Accueil', end: true },
    { to: '/profils', label: 'Explorer les profils' },
    { to: '/quiz', label: 'Trouver ma pépite' },
    ...(userId ? [{ to: '/favoris', label: 'Mes favoris' }] : []),
    ...(userId ? [{ to: '/messagerie', label: 'Messagerie', count: unread }] : []),
    ...(me?.role === 'student' ? [{ to: `/profil/${me.id}`, label: 'Mon profil' }] : []),
  ]

  async function handleSignOut() {
    onClose()
    await signOut()
    navigate('/')
  }

  return (
    <dialog ref={ref} className={s.dialog} aria-label="Menu" onClose={onClose}>
      {open && (
        <div className={s.panel}>
          <div className={s.top}>
            <span className={s.brand}>PÉPITE</span>
            <button type="button" className={s.close} onClick={onClose} aria-label="Fermer le menu">
              <img src={closeIcon} alt="" width={22} height={22} />
            </button>
          </div>

          <nav className={s.nav} aria-label="Navigation principale">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={s.link} onClick={onClose}>
                <span>{link.label}</span>
                {'count' in link && link.count ? (
                  <span className={s.count} aria-label={`${link.count} non lu(s)`}>
                    {link.count}
                  </span>
                ) : null}
              </NavLink>
            ))}
          </nav>

          <div className={s.bottom}>
            {userId ? (
              <>
                {me && (
                  <p className={s.who}>
                    Connecté : <strong>{`${me.firstName} ${me.lastName}`}</strong>
                    {me.role === 'recruiter' && me.company ? ` · ${me.company}` : ''}
                  </p>
                )}
                <Button variant="outlineLight" block onClick={handleSignOut}>
                  Se déconnecter
                </Button>
              </>
            ) : (
              <>
                <ButtonLink to="/connexion" variant="primary" block onClick={onClose}>
                  Se connecter
                </ButtonLink>
                <ButtonLink to="/inscription" variant="outlineLight" block onClick={onClose}>
                  Créer un compte
                </ButtonLink>
              </>
            )}
          </div>
        </div>
      )}
    </dialog>
  )
}

import { useEffect, useId, useRef, type ReactNode } from 'react'
import closeIcon from '../assets/icons/icon-close.svg'
import s from './Sheet.module.css'

type SheetProps = {
  open: boolean
  onClose: () => void
  title: string
  tone?: 'dark' | 'light'
  children: ReactNode
  /** Boutons collés en bas du panneau (Valider, Annuler...). */
  footer?: ReactNode
}

/**
 * Panneau modal qui monte du bas de l'écran.
 * Basé sur <dialog> : focus piégé, touche Échap et fond cliquable gérés par le navigateur.
 */
export function Sheet({ open, onClose, title, tone = 'light', children, footer }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className={s.dialog}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        // Un clic sur le fond (hors du panneau) ferme.
        if (event.target === event.currentTarget) onClose()
      }}
    >
      {open && (
        <div className={`${s.inner} ${tone === 'dark' ? s.dark : s.light}`}>
          <div className={s.handle} aria-hidden="true" />
          <div className={s.head}>
            <h2 id={titleId} className={s.title}>
              {title}
            </h2>
            <button type="button" className={s.close} onClick={onClose} aria-label="Fermer">
              <img src={closeIcon} alt="" width={22} height={22} />
            </button>
          </div>
          <div className={s.body}>{children}</div>
          {footer && <div className={s.footer}>{footer}</div>}
        </div>
      )}
    </dialog>
  )
}

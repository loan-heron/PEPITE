import type { ReactNode } from 'react'
import { toFrenchMessage } from '../lib/errors'
import { Button } from './Button'
import s from './States.module.css'

/** Indicateur de chargement centré. */
export function Loader({ label = 'Chargement…' }: { label?: string }) {
  return (
    <div className={s.loader} role="status" aria-live="polite">
      <span className={s.spinner} aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}

/** Message d'erreur avec bouton "Réessayer". */
export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <div className={s.box} role="alert">
      <p className={s.title}>Oups…</p>
      <p className={s.text}>{toFrenchMessage(error, 'Impossible de charger cette page.')}</p>
      {onRetry && (
        <div className={s.actions}>
          <Button variant="dark" onClick={onRetry}>
            Réessayer
          </Button>
        </div>
      )}
    </div>
  )
}

/** État vide (aucun résultat, liste vide...). */
export function EmptyState({
  title,
  text,
  children,
}: {
  title: string
  text?: ReactNode
  children?: ReactNode
}) {
  return (
    <div className={s.box}>
      <p className={s.title}>{title}</p>
      {text && <p className={s.text}>{text}</p>}
      {children && <div className={s.actions}>{children}</div>}
    </div>
  )
}

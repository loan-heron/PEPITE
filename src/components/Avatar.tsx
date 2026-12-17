import { useState } from 'react'
import { initials } from '../lib/format'
import s from './Avatar.module.css'

type AvatarProps = {
  src?: string | null
  firstName?: string | null
  lastName?: string | null
  size: number
  /** Couleur du rond sans photo : gris (défaut), blanc (sur fond noir) ou noir. */
  tone?: 'grey' | 'light' | 'dark'
  className?: string
}

/** Photo de profil ronde ; affiche les initiales si pas de photo ou si l'image ne charge pas. */
export function Avatar({ src, firstName, lastName, size, tone = 'grey', className }: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showImage = Boolean(src) && failedSrc !== src
  const toneClass = tone === 'light' ? s.light : tone === 'dark' ? s.dark : ''

  return (
    <span
      className={[s.avatar, toneClass, className].filter(Boolean).join(' ')}
      style={{ width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.36)) }}
      aria-hidden="true"
    >
      {showImage ? (
        <img
          src={src as string}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          onError={() => setFailedSrc(src ?? null)}
        />
      ) : (
        size >= 24 && initials(firstName, lastName)
      )}
    </span>
  )
}

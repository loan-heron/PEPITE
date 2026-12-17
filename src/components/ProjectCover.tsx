import { useState } from 'react'
import type { SpecialtyColor } from '../features/students/api'
import s from './ProjectCover.module.css'

type ProjectCoverProps = {
  url: string | null | undefined
  title: string | null | undefined
  color: SpecialtyColor
  fit?: 'cover' | 'contain'
  /** Image visible dès l'arrivée sur la page (pas de chargement différé). */
  eager?: boolean
  className?: string
  fallbackSize?: number
}

/** Visuel d'un projet ; si pas d'image (ou image cassée), aplat coloré avec le titre. */
export function ProjectCover({
  url,
  title,
  color,
  fit = 'cover',
  eager = false,
  className,
  fallbackSize = 18,
}: ProjectCoverProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const showImage = Boolean(url) && failedUrl !== url

  return (
    <div
      className={[
        s.cover,
        fit === 'contain' ? s.fitContain : s.fitCover,
        showImage ? s.withImage : s[color],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {showImage ? (
        <img
          src={url as string}
          alt={title ? `Projet : ${title}` : ''}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          onError={() => setFailedUrl(url ?? null)}
        />
      ) : (
        <span className={s.fallback} style={{ fontSize: fallbackSize }}>
          {title || 'Projet à venir'}
        </span>
      )}
    </div>
  )
}

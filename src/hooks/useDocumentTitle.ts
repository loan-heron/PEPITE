import { useEffect } from 'react'

/** Met à jour le titre de l'onglet : "Titre · PÉPITE". */
export function useDocumentTitle(title: string | null | undefined) {
  useEffect(() => {
    document.title = title ? `${title} · PÉPITE` : 'PÉPITE — Adopte un étudiant'
  }, [title])
}

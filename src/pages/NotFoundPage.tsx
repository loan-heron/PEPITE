import { ButtonLink } from '../components/Button'
import { EmptyState } from '../components/States'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function NotFoundPage() {
  useDocumentTitle('Page introuvable')
  return (
    <EmptyState title="Page introuvable" text="Cette page n’existe pas ou a été déplacée.">
      <ButtonLink to="/" variant="dark">
        Retour à l’accueil
      </ButtonLink>
    </EmptyState>
  )
}

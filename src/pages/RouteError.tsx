import { isRouteErrorResponse, useRouteError } from 'react-router'
import { Button, ButtonLink } from '../components/Button'
import { EmptyState } from '../components/States'
import NotFoundPage from './NotFoundPage'

/** Affiché si une page plante : l'en-tête reste, l'utilisateur peut recharger. */
export default function RouteError() {
  const error = useRouteError()
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />
  console.error(error)

  return (
    <EmptyState
      title="Oups, un souci d’affichage"
      text="Cette page a rencontré un problème. Rechargez-la ou revenez à l’accueil."
    >
      <Button variant="dark" onClick={() => window.location.reload()}>
        Recharger
      </Button>
      <ButtonLink to="/" variant="outline">
        Accueil
      </ButtonLink>
    </EmptyState>
  )
}

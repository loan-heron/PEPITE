import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { ButtonLink } from '../../components/Button'
import { EmptyState, Loader } from '../../components/States'
import type { Role } from './authContext'
import { useAuth } from './useAuth'

const ROLE_LABEL: Record<Role, string> = {
  student: 'aux étudiants',
  recruiter: 'aux entreprises',
}

/** Protège une page : redirige vers la connexion, puis revient ici une fois connecté. */
export function RequireAuth({ role, children }: { role?: Role; children: ReactNode }) {
  const { userId, me, loading } = useAuth()
  const location = useLocation()

  if (loading) return <Loader />

  if (!userId) {
    const next = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/connexion?next=${next}`} replace />
  }

  if (role && me?.role !== role) {
    return (
      <EmptyState title="Accès réservé" text={`Cette page est réservée ${ROLE_LABEL[role]}.`}>
        <ButtonLink to="/" variant="dark">
          Retour à l’accueil
        </ButtonLink>
      </EmptyState>
    )
  }

  return children
}

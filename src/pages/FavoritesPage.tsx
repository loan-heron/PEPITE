import { useQuery } from '@tanstack/react-query'
import { ButtonLink } from '../components/Button'
import { EmptyState, ErrorState, Loader } from '../components/States'
import { useAuth } from '../features/auth/useAuth'
import { pickCover, toSpecialty, type StudentCardData } from '../features/students/api'
import { GridCard } from '../features/students/StudentCard'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { safeHref } from '../lib/format'
import { supabase } from '../lib/supabase'
import s from './FavoritesPage.module.css'

type RawFavorite = {
  student: {
    id: string
    first_name: string
    last_name: string
    avatar_url: string | null
    study_year: number | null
    contract_types: string[] | null
    internship_months: number | null
    tagline: string | null
    specialty: { slug: string; name: string; short_name: string; color: string } | null
    projects: { title: string; cover_url: string | null; position: number }[] | null
  } | null
}

async function fetchFavorites(): Promise<StudentCardData[]> {
  const { data, error } = await supabase
    .from('favorites')
    .select(
      'student:students(id, first_name, last_name, avatar_url, study_year, contract_types, internship_months, tagline, ' +
        'specialty:specialties!students_specialty_id_fkey(slug, name, short_name, color), ' +
        'projects:student_projects(title, cover_url, position))',
    )
    .order('created_at', { ascending: false })
    .overrideTypes<RawFavorite[], { merge: false }>()
  if (error) throw error
  return data.flatMap(({ student: row }) =>
    row
      ? [
          {
            id: row.id,
            firstName: row.first_name,
            lastName: row.last_name,
            avatarUrl: safeHref(row.avatar_url) ?? null,
            studyYear: row.study_year,
            contractTypes: row.contract_types ?? [],
            internshipMonths: row.internship_months,
            tagline: row.tagline,
            specialty: toSpecialty(row.specialty),
            cover: pickCover(row.projects),
          },
        ]
      : [],
  )
}

/** « Mes favoris » : les étudiants mis en coup de cœur (étoile). */
export default function FavoritesPage() {
  useDocumentTitle('Mes favoris')
  const { userId } = useAuth()
  const query = useQuery({ queryKey: ['favorites', 'cards', userId], queryFn: fetchFavorites })

  return (
    <div className={s.page}>
      <h1 className={s.title}>Mes favoris</h1>
      {query.isPending ? (
        <Loader />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : query.data.length === 0 ? (
        <EmptyState title="Pas encore de favori" text="Touchez l’étoile d’un profil pour le retrouver ici.">
          <ButtonLink to="/profils" variant="dark">
            Voir les profils
          </ButtonLink>
        </EmptyState>
      ) : (
        <>
          <p className={s.count}>
            {query.data.length} profil{query.data.length > 1 ? 's' : ''}
          </p>
          <ul className={s.grid}>
            {query.data.map((card) => (
              <li key={card.id} className={s.cell}>
                <GridCard card={card} />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

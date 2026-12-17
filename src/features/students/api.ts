import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { safeHref, yearShort } from '../../lib/format'
import { supabase } from '../../lib/supabase'
import { filtersKey, type ProfileFilters } from './filters'

export type SpecialtyColor = 'rose' | 'turquoise' | 'bleu'

export type CardSpecialty = {
  slug: string
  name: string
  shortName: string
  color: SpecialtyColor
}

export type ProjectCoverData = { title: string; url: string | null }

/** Ce qu'il faut pour afficher un étudiant sur une carte (swipe ou grille). */
export type StudentCardData = {
  id: string
  firstName: string
  lastName: string
  avatarUrl: string | null
  studyYear: number | null
  contractTypes: string[]
  internshipMonths: number | null
  tagline: string | null
  specialty: CardSpecialty | null
  cover: ProjectCoverData | null
}

type RawSpecialty = { slug: string; name: string; short_name: string; color: string }

type RawCard = {
  id: string
  first_name: string
  last_name: string
  avatar_url: string | null
  study_year: number | null
  contract_types: string[] | null
  internship_months: number | null
  tagline: string | null
  specialty: RawSpecialty | null
  projects: { title: string; cover_url: string | null; position: number }[] | null
}

export function toSpecialtyColor(value: string | null | undefined): SpecialtyColor {
  return value === 'turquoise' || value === 'bleu' ? value : 'rose'
}

export function toSpecialty(raw: RawSpecialty | null): CardSpecialty | null {
  if (!raw) return null
  return { slug: raw.slug, name: raw.name, shortName: raw.short_name, color: toSpecialtyColor(raw.color) }
}

/** Image de couverture : premier projet (par ordre) qui a une image, sinon premier projet. */
export function pickCover(
  projects: { title: string; cover_url: string | null; position: number }[] | null,
): ProjectCoverData | null {
  if (!projects?.length) return null
  const sorted = [...projects].sort((a, b) => a.position - b.position)
  const withImage = sorted.find((p) => safeHref(p.cover_url))
  const chosen = withImage ?? sorted[0]
  return { title: chosen.title, url: safeHref(chosen.cover_url) ?? null }
}

// Colonnes publiques uniquement (l'email et le téléphone ne sont pas lisibles ici).
// `!inner` : seuls les profils qui ont choisi une spécialité apparaissent.
const CARD_SELECT =
  'id, first_name, last_name, avatar_url, study_year, contract_types, internship_months, tagline, ' +
  'specialty:specialties!students_specialty_id_fkey!inner(slug, name, short_name, color), ' +
  'projects:student_projects(title, cover_url, position)'

async function fetchStudentCards(filters: ProfileFilters): Promise<StudentCardData[]> {
  let query = supabase.from('students').select(CARD_SELECT)
  if (filters.years.length) query = query.in('study_year', filters.years)
  if (filters.specialties.length) query = query.in('specialty.slug', filters.specialties)
  if (filters.contracts.length) query = query.overlaps('contract_types', filters.contracts)

  const { data, error } = await query
    .order('updated_at', { ascending: false })
    .order('id')
    .limit(200)
    .overrideTypes<RawCard[], { merge: false }>()
  if (error) throw error

  return data.map((row) => ({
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
  }))
}

async function countStudents(filters: ProfileFilters): Promise<number> {
  let query = supabase
    .from('students')
    .select('id, specialty:specialties!students_specialty_id_fkey!inner(slug)', { count: 'exact', head: true })
  if (filters.years.length) query = query.in('study_year', filters.years)
  if (filters.specialties.length) query = query.in('specialty.slug', filters.specialties)
  if (filters.contracts.length) query = query.overlaps('contract_types', filters.contracts)
  const { count, error } = await query
  if (error) throw error
  return count ?? 0
}

export function useStudentCards(filters: ProfileFilters, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: ['students', 'cards', filtersKey(filters)],
    queryFn: () => fetchStudentCards(filters),
    enabled: options.enabled ?? true,
  })
}

/** Nombre de profils pour des filtres en cours de choix (bouton « Voir N profils »). */
export function useStudentCount(filters: ProfileFilters) {
  return useQuery({
    queryKey: ['students', 'count', filtersKey(filters)],
    queryFn: () => countStudents(filters),
    placeholderData: keepPreviousData,
  })
}

/** « Erwan LEMOULT », comme sur les cartes de la maquette. */
export function cardName(firstName: string, lastName: string): string {
  return `${firstName} ${lastName.toUpperCase()}`.trim()
}

/** « Création numérique & webdesign - B1 ». */
export function cardSubtitle(card: Pick<StudentCardData, 'specialty' | 'studyYear'>): string {
  const year = yearShort(card.studyYear)
  const name = card.specialty?.shortName ?? 'Spécialité à préciser'
  return year ? `${name} - ${year}` : name
}

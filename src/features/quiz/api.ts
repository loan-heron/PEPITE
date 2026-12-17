import { useQuery } from '@tanstack/react-query'
import { safeHref } from '../../lib/format'
import { supabase } from '../../lib/supabase'
import { pickCover, toSpecialty, type StudentCardData } from '../students/api'
import type { Candidate } from './questions'

export type QuizCandidate = Candidate & { card: StudentCardData }

type RawRow = {
  id: string
  first_name: string
  last_name: string
  avatar_url: string | null
  study_year: number | null
  contract_types: string[] | null
  internship_months: number | null
  tagline: string | null
  remote_ok: boolean | null
  portfolio_url: string | null
  cv_url: string | null
  specialty: { slug: string; name: string; short_name: string; color: string } | null
  projects: { title: string; cover_url: string | null; position: number }[] | null
  skills: { skill: { name: string } | null }[] | null
}

// Colonnes publiques uniquement. Seuls les profils avec une spécialité sont proposés.
const SELECT =
  'id, first_name, last_name, avatar_url, study_year, contract_types, internship_months, tagline, ' +
  'remote_ok, portfolio_url, cv_url, ' +
  'specialty:specialties!students_specialty_id_fkey!inner(slug, name, short_name, color), ' +
  'projects:student_projects(title, cover_url, position), ' +
  'skills:student_skills(skill:skills(name))'

async function fetchCandidates(): Promise<QuizCandidate[]> {
  const { data, error } = await supabase
    .from('students')
    .select(SELECT)
    .order('updated_at', { ascending: false })
    .order('id')
    .limit(300)
    .overrideTypes<RawRow[], { merge: false }>()
  if (error) throw error

  return data.map((row) => {
    const card: StudentCardData = {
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
    }
    return {
      id: row.id,
      card,
      specialtySlug: row.specialty?.slug ?? null,
      studyYear: row.study_year,
      contractTypes: card.contractTypes,
      internshipMonths: row.internship_months,
      skills: (row.skills ?? []).map((s) => s.skill?.name).filter((n): n is string => Boolean(n)),
      remoteOk: row.remote_ok,
      hasPortfolio: Boolean(safeHref(row.portfolio_url)),
      hasCv: Boolean(safeHref(row.cv_url)),
      projectCount: row.projects?.length ?? 0,
    }
  })
}

export function useQuizCandidates() {
  return useQuery({ queryKey: ['students', 'quiz'], queryFn: fetchCandidates })
}

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { TablesUpdate } from '../../lib/database.types'
import { UserFacingError } from '../../lib/errors'
import { safeHref } from '../../lib/format'
import { supabase } from '../../lib/supabase'
import { toSpecialty, type CardSpecialty } from '../students/api'
import { SPECIALTY_SLUGS } from '../students/filters'
import { sortExperiences } from './validation'

export type Experience = {
  id: string
  jobTitle: string
  company: string
  companyUrl: string | null
  location: string | null
  startDate: string | null
  endDate: string | null
  description: string | null
}

export type Project = {
  id: string
  title: string
  description: string | null
  coverUrl: string | null
  projectUrl: string | null
  repoUrl: string | null
  position: number
}

export type ProfileSpecialty = CardSpecialty & { id: string }

/** Profil complet d'un étudiant (colonnes publiques uniquement). */
export type StudentProfile = {
  id: string
  firstName: string
  lastName: string
  city: string | null
  bio: string | null
  avatarUrl: string | null
  bannerUrl: string | null
  portfolioUrl: string | null
  linkedinUrl: string | null
  githubUrl: string | null
  websiteUrl: string | null
  cvUrl: string | null
  cvName: string | null
  studyYear: number | null
  contractTypes: string[]
  internshipMonths: number | null
  tagline: string | null
  specialty: ProfileSpecialty | null
  experiences: Experience[]
  projects: Project[]
  skills: string[]
}

type RawSpecialty = { id: string; slug: string; name: string; short_name: string; color: string }

type RawProfile = {
  id: string
  first_name: string
  last_name: string
  city: string | null
  bio: string | null
  avatar_url: string | null
  banner_url: string | null
  portfolio_url: string | null
  linkedin_url: string | null
  github_url: string | null
  website_url: string | null
  cv_url: string | null
  cv_name: string | null
  study_year: number | null
  contract_types: string[] | null
  internship_months: number | null
  tagline: string | null
  specialty: RawSpecialty | null
  experiences: {
    id: string
    job_title: string
    company: string
    company_url: string | null
    location: string | null
    start_date: string | null
    end_date: string | null
    description: string | null
  }[]
  projects: {
    id: string
    title: string
    description: string | null
    cover_url: string | null
    project_url: string | null
    repo_url: string | null
    position: number
    created_at: string
  }[]
  skills: { skill: { name: string } | null }[]
}

const PROFILE_SELECT =
  'id, first_name, last_name, city, bio, avatar_url, banner_url, portfolio_url, linkedin_url, ' +
  'github_url, website_url, cv_url, cv_name, study_year, contract_types, internship_months, tagline, ' +
  'specialty:specialties!students_specialty_id_fkey(id, slug, name, short_name, color), ' +
  'experiences:student_experiences(id, job_title, company, company_url, location, start_date, end_date, description), ' +
  'projects:student_projects(id, title, description, cover_url, project_url, repo_url, position, created_at), ' +
  'skills:student_skills(skill:skills(name))'

const link = (url: string | null) => safeHref(url) ?? null

async function fetchStudentProfile(id: string): Promise<StudentProfile | null> {
  const { data, error } = await supabase
    .from('students')
    .select(PROFILE_SELECT)
    .eq('id', id)
    .maybeSingle<RawProfile>()
  if (error) throw error
  if (!data) return null

  const specialty = toSpecialty(data.specialty)
  return {
    id: data.id,
    firstName: data.first_name,
    lastName: data.last_name,
    city: data.city,
    bio: data.bio,
    avatarUrl: link(data.avatar_url),
    bannerUrl: link(data.banner_url),
    portfolioUrl: link(data.portfolio_url),
    linkedinUrl: link(data.linkedin_url),
    githubUrl: link(data.github_url),
    websiteUrl: link(data.website_url),
    cvUrl: link(data.cv_url),
    cvName: data.cv_name,
    studyYear: data.study_year,
    contractTypes: data.contract_types ?? [],
    internshipMonths: data.internship_months,
    tagline: data.tagline,
    specialty: specialty && data.specialty ? { ...specialty, id: data.specialty.id } : null,
    experiences: sortExperiences(
      (data.experiences ?? []).map((e) => ({
        id: e.id,
        jobTitle: e.job_title,
        company: e.company,
        companyUrl: link(e.company_url),
        location: e.location,
        startDate: e.start_date,
        endDate: e.end_date,
        description: e.description,
      })),
    ),
    projects: [...(data.projects ?? [])]
      .sort((a, b) => a.position - b.position || a.created_at.localeCompare(b.created_at))
      .map((p) => ({
        id: p.id,
        title: p.title,
        description: p.description,
        coverUrl: link(p.cover_url),
        projectUrl: link(p.project_url),
        repoUrl: link(p.repo_url),
        position: p.position,
      })),
    skills: (data.skills ?? [])
      .map((s) => s.skill?.name)
      .filter((name): name is string => Boolean(name))
      .sort((a, b) => a.localeCompare(b, 'fr', { sensitivity: 'base' })),
  }
}

export function useStudentProfile(id: string | null) {
  return useQuery({
    queryKey: ['student', id],
    queryFn: () => fetchStudentProfile(id as string),
    enabled: id !== null,
  })
}

/** Les 3 spécialités, dans l'ordre des filtres. */
export function useSpecialties() {
  return useQuery({
    queryKey: ['specialties'],
    staleTime: Infinity,
    queryFn: async (): Promise<ProfileSpecialty[]> => {
      const { data, error } = await supabase.from('specialties').select('id, slug, name, short_name, color')
      if (error) throw error
      const order = (slug: string) => {
        const i = (SPECIALTY_SLUGS as readonly string[]).indexOf(slug)
        return i === -1 ? 99 : i
      }
      return (data as RawSpecialty[])
        .filter((row) => row.slug)
        .sort((a, b) => order(a.slug) - order(b.slug))
        .map((row) => ({ ...(toSpecialty(row) as CardSpecialty), id: row.id }))
    },
  })
}

/** Email et téléphone : visibles par l'étudiant lui-même et par les entreprises connectées. */
export function useStudentContact(id: string, enabled: boolean) {
  return useQuery({
    queryKey: ['student', id, 'contact'],
    enabled,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('student_contact', { p_student_id: id })
      if (error) throw error
      return data[0] ?? null
    },
  })
}

// --- Écritures (réservées au propriétaire du profil, contrôlé par la base) ---------

export async function updateStudent(id: string, patch: TablesUpdate<'students'>) {
  const { data, error } = await supabase.from('students').update(patch).eq('id', id).select('id')
  if (error) throw error
  if (!data.length) throw new UserFacingError('Modification refusée : ce profil n’est pas le vôtre.')
}

export type ExperienceInput = {
  job_title: string
  company: string
  company_url: string | null
  location: string | null
  start_date: string | null
  end_date: string | null
  description: string | null
}

export async function saveExperience(studentId: string, input: ExperienceInput, id?: string) {
  const query = id
    ? supabase.from('student_experiences').update(input).eq('id', id).select('id')
    : supabase.from('student_experiences').insert({ ...input, student_id: studentId }).select('id')
  const { data, error } = await query
  if (error) throw error
  if (!data.length) throw new UserFacingError('Cette expérience n’existe plus.')
}

export async function deleteExperience(id: string) {
  const { error } = await supabase.from('student_experiences').delete().eq('id', id)
  if (error) throw error
}

export async function setMySkills(names: string[]) {
  const { error } = await supabase.rpc('set_my_skills', { p_names: names })
  if (error) throw error
}

export type ProjectInput = {
  title: string
  description: string | null
  cover_url: string | null
  project_url: string | null
  repo_url: string | null
}

export async function saveProject(studentId: string, input: ProjectInput, id: string | undefined, position: number) {
  const query = id
    ? supabase.from('student_projects').update(input).eq('id', id).select('id')
    : supabase.from('student_projects').insert({ ...input, student_id: studentId, position }).select('id')
  const { data, error } = await query
  if (error) throw error
  if (!data.length) throw new UserFacingError('Ce projet n’existe plus.')
}

export async function deleteProject(id: string) {
  const { error } = await supabase.from('student_projects').delete().eq('id', id)
  if (error) throw error
}

/**
 * Lance une modification du profil puis recharge le profil et les cartes.
 * `mutateAsync` attend le rechargement : le panneau se ferme sur des données à jour.
 */
export function useProfileAction<TVars>(action: (vars: TVars) => Promise<void>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: action,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['student'] }),
        queryClient.invalidateQueries({ queryKey: ['students'] }),
      ]),
  })
}

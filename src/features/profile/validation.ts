import { normalizeUrl, type ContractType } from '../../lib/format'

/** Limites identiques aux contraintes de la base (voir migrations). */
export const LIMITS = {
  name: 50,
  tagline: 140,
  bio: 1500,
  city: 80,
  phone: 30,
  jobTitle: 80,
  company: 80,
  location: 80,
  description: 600,
  projectTitle: 80,
  skill: 40,
  skills: 30,
  url: 300,
} as const

export type Errors<T> = Partial<Record<keyof T, string>>

function tooLong(value: string, max: number): string | undefined {
  return value.trim().length > max ? `${max} caractères maximum.` : undefined
}

function required(value: string, label: string, max: number): string | undefined {
  if (!value.trim()) return `${label} est obligatoire.`
  return tooLong(value, max)
}

/** Lien facultatif : vide → null, sinon adresse web complète. */
export function checkUrl(value: string): { url: string | null; error?: string } {
  const url = normalizeUrl(value)
  if (url === 'invalid') return { url: null, error: 'Adresse web invalide (ex. monsite.fr).' }
  if (url && url.length > LIMITS.url) return { url: null, error: 'Lien trop long.' }
  return { url }
}

function clean<T>(errors: Errors<T>): Errors<T> {
  return Object.fromEntries(Object.entries(errors).filter(([, v]) => v)) as Errors<T>
}

// --- Informations principales ------------------------------------------------

export type InfoValues = {
  firstName: string
  lastName: string
  specialtyId: string
  studyYear: number | null
  contracts: ContractType[]
  internshipMonths: number | null
  tagline: string
  city: string
  phone: string
}

export function validateInfo(v: InfoValues): Errors<InfoValues> {
  return clean<InfoValues>({
    firstName: required(v.firstName, 'Le prénom', LIMITS.name),
    lastName: required(v.lastName, 'Le nom', LIMITS.name),
    specialtyId: v.specialtyId ? undefined : 'Choisissez votre spécialité.',
    studyYear: v.studyYear && v.studyYear >= 1 && v.studyYear <= 5 ? undefined : 'Choisissez votre année.',
    tagline: tooLong(v.tagline, LIMITS.tagline),
    city: tooLong(v.city, LIMITS.city),
    phone:
      v.phone.trim() && !/^\+?[\d\s.\-()]{6,30}$/.test(v.phone.trim())
        ? 'Numéro invalide (ex. 06 12 34 56 78).'
        : undefined,
  })
}

// --- Liens -------------------------------------------------------------------

export type LinksValues = { portfolio: string; linkedin: string; github: string; website: string }

export function validateLinks(v: LinksValues): Errors<LinksValues> {
  return clean<LinksValues>({
    portfolio: checkUrl(v.portfolio).error,
    linkedin: checkUrl(v.linkedin).error,
    github: checkUrl(v.github).error,
    website: checkUrl(v.website).error,
  })
}

// --- Expérience --------------------------------------------------------------

export type ExperienceValues = {
  jobTitle: string
  company: string
  companyUrl: string
  location: string
  /** "AAAA-MM" ou "" */
  start: string
  /** "AAAA-MM" ou "" (vide = en cours) */
  end: string
  description: string
}

export function validateExperience(v: ExperienceValues): Errors<ExperienceValues> {
  return clean<ExperienceValues>({
    jobTitle: required(v.jobTitle, 'Le poste', LIMITS.jobTitle),
    company: required(v.company, 'L’entreprise', LIMITS.company),
    companyUrl: checkUrl(v.companyUrl).error,
    location: tooLong(v.location, LIMITS.location),
    start: isMonth(v.start) ? undefined : 'Indiquez le mois et l’année de début.',
    end:
      v.end && !isMonth(v.end)
        ? 'Date de fin incomplète.'
        : v.end && isMonth(v.start) && v.end < v.start
          ? 'La fin doit être après le début.'
          : undefined,
    description: tooLong(v.description, LIMITS.description),
  })
}

// --- Projet ------------------------------------------------------------------

export type ProjectValues = { title: string; description: string; projectUrl: string; repoUrl: string }

export function validateProject(v: ProjectValues): Errors<ProjectValues> {
  return clean<ProjectValues>({
    title: required(v.title, 'Le titre', LIMITS.projectTitle),
    description: tooLong(v.description, LIMITS.description),
    projectUrl: checkUrl(v.projectUrl).error,
    repoUrl: checkUrl(v.repoUrl).error,
  })
}

// --- Compétences -------------------------------------------------------------

/** Ajoute une compétence à la liste (sans doublon, longueur et nombre limités). */
export function addSkill(list: readonly string[], raw: string): { list: string[]; error?: string } {
  const name = raw.trim().replace(/\s+/g, ' ')
  if (!name) return { list: [...list] }
  if (name.length > LIMITS.skill) return { list: [...list], error: `${LIMITS.skill} caractères maximum.` }
  if (list.some((s) => s.toLowerCase() === name.toLowerCase())) {
    return { list: [...list], error: 'Déjà dans la liste.' }
  }
  if (list.length >= LIMITS.skills) return { list: [...list], error: `${LIMITS.skills} compétences maximum.` }
  return { list: [...list, name] }
}

// --- Mois ----------------------------------------------------------------------

export function isMonth(value: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(value)
}

/** "2025-09-01" → "2025-09" */
export function toMonth(date: string | null | undefined): string {
  const m = /^(\d{4}-\d{2})/.exec(date ?? '')
  return m && isMonth(m[1]) ? m[1] : ''
}

/** "2025-09" → "2025-09-01" (format date de la base) */
export function fromMonth(month: string): string | null {
  return isMonth(month) ? `${month}-01` : null
}

/** Expériences : en cours d'abord, puis les plus récentes. */
export function sortExperiences<T extends { startDate: string | null; endDate: string | null }>(
  list: readonly T[],
): T[] {
  return [...list].sort((a, b) => {
    const aCurrent = a.endDate === null ? 1 : 0
    const bCurrent = b.endDate === null ? 1 : 0
    if (aCurrent !== bCurrent) return bCurrent - aCurrent
    const byStart = (b.startDate ?? '').localeCompare(a.startDate ?? '')
    return byStart || (b.endDate ?? '').localeCompare(a.endDate ?? '')
  })
}

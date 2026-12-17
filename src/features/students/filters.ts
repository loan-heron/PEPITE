import { isContractType, type ContractType } from '../../lib/format'

/** Filtres de la page Profils, stockés dans l'adresse (partageable, bouton retour OK). */

export const SPECIALTY_SLUGS = ['crea', 'marketing', 'ia-data'] as const
export type SpecialtySlug = (typeof SPECIALTY_SLUGS)[number]

export const YEARS = [1, 2, 3, 4, 5] as const
export const CONTRACTS: readonly ContractType[] = ['stage', 'alternance']

export type ProfileFilters = {
  years: number[]
  specialties: SpecialtySlug[]
  contracts: ContractType[]
}

export type ProfilesView = 'swipe' | 'grille'

export const EMPTY_FILTERS: ProfileFilters = { years: [], specialties: [], contracts: [] }

function parseList(value: string | null): string[] {
  if (!value) return []
  return value
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
}

function isSpecialtySlug(value: string): value is SpecialtySlug {
  return (SPECIALTY_SLUGS as readonly string[]).includes(value)
}

/** Lit les filtres depuis l'adresse ; ignore toute valeur inconnue. */
export function readFilters(params: URLSearchParams): ProfileFilters {
  const years = new Set(
    parseList(params.get('annee'))
      .map(Number)
      .filter((n) => Number.isInteger(n) && n >= 1 && n <= 5),
  )
  const specialties = new Set(parseList(params.get('spe')).filter(isSpecialtySlug))
  const contracts = new Set(parseList(params.get('contrat')).filter(isContractType))

  return {
    years: YEARS.filter((y) => years.has(y)),
    specialties: SPECIALTY_SLUGS.filter((s) => specialties.has(s)),
    contracts: CONTRACTS.filter((c) => contracts.has(c)),
  }
}

/** Écrit les filtres dans une copie des paramètres (supprime ceux qui sont vides). */
export function writeFilters(params: URLSearchParams, filters: ProfileFilters): URLSearchParams {
  const next = new URLSearchParams(params)
  const entries: [string, readonly (string | number)[]][] = [
    ['annee', filters.years],
    ['spe', filters.specialties],
    ['contrat', filters.contracts],
  ]
  for (const [key, values] of entries) {
    if (values.length) next.set(key, values.join(','))
    else next.delete(key)
  }
  return next
}

export function readView(params: URLSearchParams): ProfilesView {
  return params.get('vue') === 'grille' ? 'grille' : 'swipe'
}

export function countActive(filters: ProfileFilters): number {
  return filters.years.length + filters.specialties.length + filters.contracts.length
}

/** Clé stable (même filtres = même clé), pour le cache et la position dans le paquet de cartes. */
export function filtersKey(filters: ProfileFilters): string {
  return `a=${filters.years.join(',')}|s=${filters.specialties.join(',')}|c=${filters.contracts.join(',')}`
}

/** Ajoute ou retire une valeur d'une liste. */
export function toggleValue<T>(list: readonly T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
}

/** Libellés et couleurs des spécialités (mêmes valeurs que la table `specialties`). */
export const SPECIALTY_INFO: Record<SpecialtySlug, { name: string; color: 'rose' | 'turquoise' | 'bleu' }> = {
  crea: { name: 'Création numérique et webdesign', color: 'rose' },
  marketing: {
    name: 'Chef de projet marketing digital, communication & stratégie commerciale',
    color: 'turquoise',
  },
  'ia-data': { name: 'Chef de projet développement d’IA & Data', color: 'bleu' },
}

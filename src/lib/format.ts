/** Petites fonctions d'affichage partagées (noms, années, contrats, dates). */

export function fullName(first: string | null | undefined, last: string | null | undefined): string {
  return [first, last].filter(Boolean).join(' ').trim() || 'Profil'
}

export function initials(first: string | null | undefined, last: string | null | undefined): string {
  const a = first?.trim().charAt(0) ?? ''
  const b = last?.trim().charAt(0) ?? ''
  return (a + b).toUpperCase() || '?'
}

const YEAR_SHORT = ['B1', 'B2', 'B3', 'M1', 'M2'] as const

/** Année d'études courte, comme sur les cartes de la maquette (B1, B2, B3, M1, M2). */
export function yearShort(year: number | null | undefined): string | null {
  if (!year || year < 1 || year > 5) return null
  return YEAR_SHORT[year - 1]
}

/** Année d'études longue (Bac +1 ... Bac +5), comme dans les filtres. */
export function yearLong(year: number | null | undefined): string | null {
  if (!year || year < 1 || year > 5) return null
  return `Bac +${year}`
}

export type ContractType = 'stage' | 'alternance'

export function isContractType(value: string): value is ContractType {
  return value === 'stage' || value === 'alternance'
}

/** Phrase de recherche affichée sous le nom ("En recherche d'un stage de 2 mois", ...). */
export function contractSentence(
  types: readonly string[] | null | undefined,
  months: number | null | undefined,
): string | null {
  const stage = types?.includes('stage') ?? false
  const alternance = types?.includes('alternance') ?? false
  const duration = months ? `${months} mois` : null
  if (stage && alternance) {
    return duration
      ? `En recherche d’un stage (${duration}) ou d’une alternance`
      : 'En recherche d’un stage ou d’une alternance'
  }
  if (stage) return duration ? `En recherche d’un stage de ${duration}` : 'En recherche d’un stage'
  if (alternance) return 'En recherche d’une alternance'
  return null
}

const MONTHS = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
]

/** "2025-09-01" -> "septembre 2025" (sans décalage de fuseau horaire). */
export function monthYear(isoDate: string | null | undefined): string | null {
  if (!isoDate) return null
  const match = /^(\d{4})-(\d{2})/.exec(isoDate)
  if (!match) return null
  const month = Number(match[2])
  if (month < 1 || month > 12) return null
  return `${MONTHS[month - 1]} ${match[1]}`
}

/** Période d'une expérience : "Depuis septembre 2025" ou "avril 2026 – mai 2026". */
export function periodLabel(start: string | null, end: string | null): string | null {
  const s = monthYear(start)
  const e = monthYear(end)
  if (s && !e) return `Depuis ${s}`
  if (s && e) return s === e ? capitalize(s) : `${capitalize(s)} – ${e}`
  if (!s && e) return `Jusqu’en ${e}`
  return null
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** Heure ou date courte pour la messagerie ("14:05", "Hier", "12/11"). */
export function shortTime(iso: string, now: Date = new Date()): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const sameDay = date.toDateString() === now.toDateString()
  if (sameDay) {
    return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
  }
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (date.toDateString() === yesterday.toDateString()) return 'Hier'
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })
}

/** Libellé de jour pour séparer les messages ("Aujourd'hui", "Hier", "12 novembre 2026"). */
export function dayLabel(iso: string, now: Date = new Date()): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  if (date.toDateString() === now.toDateString()) return 'Aujourd’hui'
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (date.toDateString() === yesterday.toDateString()) return 'Hier'
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
}

/**
 * Normalise un lien saisi par l'utilisateur : ajoute https:// si besoin.
 * Retourne null si vide, ou "invalid" si ce n'est pas une adresse web.
 */
export function normalizeUrl(input: string): string | null | 'invalid' {
  const value = input.trim()
  if (!value) return null
  const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`
  try {
    const url = new URL(withProtocol)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return 'invalid'
    if (!url.hostname.includes('.') || /\s/.test(value)) return 'invalid'
    return url.toString()
  } catch {
    return 'invalid'
  }
}

/** Affichage court d'un lien : "behance.net/lea" au lieu de "https://www.behance.net/lea/". */
export function prettyUrl(url: string): string {
  return url.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/$/, '')
}

/** N'autorise que les liens http(s) dans un href (protection XSS). */
export function safeHref(url: string | null | undefined): string | undefined {
  if (!url) return undefined
  return /^https?:\/\//i.test(url) || url.startsWith('/') ? url : undefined
}

/** Vrai si la valeur ressemble à un identifiant de profil (uuid). */
export function isUuid(value: string | null | undefined): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value ?? '')
}

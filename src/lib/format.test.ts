import { describe, expect, it } from 'vitest'
import {
  contractSentence,
  dayLabel,
  fullName,
  initials,
  monthYear,
  normalizeUrl,
  periodLabel,
  prettyUrl,
  safeHref,
  shortTime,
  yearLong,
  yearShort,
} from './format'

describe('noms', () => {
  it('assemble prénom et nom', () => {
    expect(fullName('Léa', 'Martin')).toBe('Léa Martin')
    expect(fullName('', null)).toBe('Profil')
  })
  it('calcule les initiales', () => {
    expect(initials('léa', 'martin')).toBe('LM')
    expect(initials(null, undefined)).toBe('?')
  })
})

describe('années', () => {
  it('formate les années courtes et longues', () => {
    expect(yearShort(1)).toBe('B1')
    expect(yearShort(4)).toBe('M1')
    expect(yearLong(3)).toBe('Bac +3')
    expect(yearShort(0)).toBeNull()
    expect(yearLong(null)).toBeNull()
  })
})

describe('contrats', () => {
  it('décrit la recherche', () => {
    expect(contractSentence(['stage'], 2)).toBe('En recherche d’un stage de 2 mois')
    expect(contractSentence(['alternance'], null)).toBe('En recherche d’une alternance')
    expect(contractSentence(['stage', 'alternance'], 3)).toBe(
      'En recherche d’un stage (3 mois) ou d’une alternance',
    )
    expect(contractSentence([], null)).toBeNull()
  })
})

describe('dates', () => {
  it('affiche mois et année sans décalage horaire', () => {
    expect(monthYear('2025-09-01')).toBe('septembre 2025')
    expect(monthYear('pas une date')).toBeNull()
  })
  it('affiche une période', () => {
    expect(periodLabel('2025-09-01', null)).toBe('Depuis septembre 2025')
    expect(periodLabel('2026-04-01', '2026-05-29')).toBe('Avril 2026 – mai 2026')
    expect(periodLabel(null, null)).toBeNull()
  })
  it('affiche une heure courte', () => {
    const now = new Date('2026-12-17T15:00:00')
    expect(shortTime('2026-12-16T10:00:00', now)).toBe('Hier')
    expect(dayLabel('2026-12-17T08:00:00', now)).toBe('Aujourd’hui')
  })
})

describe('liens', () => {
  it('ajoute https:// et refuse les adresses invalides', () => {
    expect(normalizeUrl('monsite.fr')).toBe('https://monsite.fr/')
    expect(normalizeUrl('  ')).toBeNull()
    expect(normalizeUrl('javascript:alert(1)')).toBe('invalid')
    expect(normalizeUrl('pas un lien')).toBe('invalid')
  })
  it('raccourcit un lien pour l’affichage', () => {
    expect(prettyUrl('https://www.behance.net/lea/')).toBe('behance.net/lea')
  })
  it('bloque les liens dangereux', () => {
    expect(safeHref('javascript:alert(1)')).toBeUndefined()
    expect(safeHref('https://exemple.fr')).toBe('https://exemple.fr')
    expect(safeHref('/demo/a.webp')).toBe('/demo/a.webp')
  })
})

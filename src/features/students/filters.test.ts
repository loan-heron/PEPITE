import { describe, expect, it } from 'vitest'
import {
  EMPTY_FILTERS,
  countActive,
  filtersKey,
  readFilters,
  readView,
  toggleValue,
  writeFilters,
} from './filters'

describe('filtres des profils', () => {
  it('lit les filtres de l’adresse et ignore les valeurs inconnues', () => {
    const params = new URLSearchParams('annee=3,1,9,x,1&spe=ia-data,hack,crea&contrat=alternance,cdi')
    expect(readFilters(params)).toEqual({
      years: [1, 3],
      specialties: ['crea', 'ia-data'],
      contracts: ['alternance'],
    })
  })

  it('renvoie des filtres vides sans paramètre', () => {
    expect(readFilters(new URLSearchParams())).toEqual(EMPTY_FILTERS)
  })

  it('écrit les filtres sans toucher aux autres paramètres', () => {
    const start = new URLSearchParams('vue=grille&annee=2')
    const next = writeFilters(start, { years: [], specialties: ['marketing'], contracts: ['stage'] })
    expect(next.get('vue')).toBe('grille')
    expect(next.has('annee')).toBe(false)
    expect(next.get('spe')).toBe('marketing')
    expect(next.get('contrat')).toBe('stage')
    expect(start.get('annee')).toBe('2')
  })

  it('fait l’aller-retour adresse → filtres → adresse', () => {
    const filters = { years: [1, 5], specialties: ['crea' as const], contracts: ['stage' as const] }
    expect(readFilters(writeFilters(new URLSearchParams(), filters))).toEqual(filters)
  })

  it('choisit la vue', () => {
    expect(readView(new URLSearchParams('vue=grille'))).toBe('grille')
    expect(readView(new URLSearchParams('vue=autre'))).toBe('swipe')
  })

  it('compte, identifie et bascule', () => {
    const filters = { years: [1], specialties: ['crea' as const], contracts: [] }
    expect(countActive(filters)).toBe(2)
    expect(filtersKey(filters)).toBe(filtersKey({ ...filters }))
    expect(filtersKey(filters)).not.toBe(filtersKey(EMPTY_FILTERS))
    expect(toggleValue([1, 2], 2)).toEqual([1])
    expect(toggleValue([1], 3)).toEqual([1, 3])
  })
})

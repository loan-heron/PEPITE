import { describe, expect, it } from 'vitest'
import { isUuid } from '../../lib/format'
import {
  addSkill,
  fromMonth,
  sortExperiences,
  toMonth,
  validateExperience,
  validateInfo,
  validateLinks,
  validateProject,
} from './validation'

const info = {
  firstName: 'Léa',
  lastName: 'Martin',
  specialtyId: 'x',
  studyYear: 2,
  contracts: [],
  internshipMonths: null,
  tagline: '',
  city: '',
  phone: '',
}

describe('validateInfo', () => {
  it('accepte un profil complet', () => {
    expect(validateInfo(info)).toEqual({})
  })
  it('exige prénom, nom, spécialité et année', () => {
    const e = validateInfo({ ...info, firstName: ' ', lastName: '', specialtyId: '', studyYear: null })
    expect(Object.keys(e).sort()).toEqual(['firstName', 'lastName', 'specialtyId', 'studyYear'])
  })
  it('refuse un téléphone fantaisiste', () => {
    expect(validateInfo({ ...info, phone: 'appelez-moi' }).phone).toBeTruthy()
    expect(validateInfo({ ...info, phone: '+33 6 12 34 56 78' }).phone).toBeUndefined()
  })
})

describe('validateLinks', () => {
  it('accepte vide ou adresse sans https', () => {
    expect(validateLinks({ portfolio: 'lea.fr', linkedin: '', github: '', website: '' })).toEqual({})
  })
  it('refuse une adresse invalide', () => {
    expect(validateLinks({ portfolio: 'pas un lien', linkedin: '', github: '', website: '' }).portfolio).toBeTruthy()
  })
})

describe('validateExperience', () => {
  const xp = { jobTitle: 'Caissier', company: 'Carrefour', companyUrl: '', location: '', start: '2026-09', end: '', description: '' }
  it('accepte une expérience en cours', () => {
    expect(validateExperience(xp)).toEqual({})
  })
  it('refuse une fin avant le début', () => {
    expect(validateExperience({ ...xp, end: '2026-01' }).end).toBeTruthy()
  })
  it('exige le début', () => {
    expect(validateExperience({ ...xp, start: '' }).start).toBeTruthy()
  })
})

describe('validateProject', () => {
  it('exige un titre', () => {
    expect(validateProject({ title: '', description: '', projectUrl: '', repoUrl: '' }).title).toBeTruthy()
  })
})

describe('addSkill', () => {
  it('ajoute sans doublon', () => {
    expect(addSkill(['Figma'], '  figma ').error).toBeTruthy()
    expect(addSkill(['Figma'], 'Node  js').list).toEqual(['Figma', 'Node js'])
  })
  it('limite à 30', () => {
    const many = Array.from({ length: 30 }, (_, i) => `s${i}`)
    expect(addSkill(many, 'Git').error).toBeTruthy()
  })
})

describe('mois et tri', () => {
  it('convertit les dates', () => {
    expect(toMonth('2025-09-01')).toBe('2025-09')
    expect(toMonth(null)).toBe('')
    expect(fromMonth('2025-09')).toBe('2025-09-01')
    expect(fromMonth('')).toBeNull()
  })
  it('met les expériences en cours en premier', () => {
    const list = [
      { id: 'a', startDate: '2024-01-01', endDate: '2024-06-01' },
      { id: 'b', startDate: '2023-01-01', endDate: null },
      { id: 'c', startDate: '2025-01-01', endDate: '2025-03-01' },
    ]
    expect(sortExperiences(list).map((x) => x.id)).toEqual(['b', 'c', 'a'])
  })
  it('reconnaît un uuid', () => {
    expect(isUuid('de000000-0000-4000-8000-000000000001')).toBe(true)
    expect(isUuid('abc')).toBe(false)
  })
})

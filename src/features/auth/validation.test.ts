import { describe, expect, it } from 'vitest'
import { isSchoolEmail, safeNext, validateLogin, validateSignup, type SignupValues } from './validation'

const base: SignupValues = {
  role: 'recruiter',
  firstName: 'Claire',
  lastName: 'Durand',
  company: 'Studio Test',
  email: 'claire@studio.fr',
  password: 'motdepasse',
}

describe('connexion', () => {
  it('exige email et mot de passe', () => {
    expect(validateLogin({ email: '', password: '' })).toEqual({
      email: 'Indiquez votre email.',
      password: 'Indiquez votre mot de passe.',
    })
    expect(validateLogin({ email: 'pas-un-email', password: 'x' }).email).toBe('Adresse email invalide.')
    expect(validateLogin({ email: 'a@b.fr', password: 'x' })).toEqual({})
  })
})

describe('inscription', () => {
  it('accepte une entreprise complète', () => {
    expect(validateSignup(base)).toEqual({})
  })

  it('exige le nom de l’entreprise seulement pour les entreprises', () => {
    expect(validateSignup({ ...base, company: ' ' }).company).toBeDefined()
    expect(
      validateSignup({ ...base, role: 'student', company: '', email: 'lea@lamanu-student.fr' }),
    ).toEqual({})
  })

  it('impose l’adresse de l’école aux étudiants', () => {
    expect(validateSignup({ ...base, role: 'student', email: 'lea@gmail.com' }).email).toContain(
      '@lamanu-student.fr',
    )
    expect(isSchoolEmail(' Lea@LaManu-Student.fr ')).toBe(true)
    expect(isSchoolEmail('lea@lamanu-student.fr.evil.com')).toBe(false)
  })

  it('refuse un mot de passe trop court', () => {
    expect(validateSignup({ ...base, password: '1234567' }).password).toBe('Au moins 8 caractères.')
  })
})

describe('redirection après connexion', () => {
  it('garde un chemin interne', () => {
    expect(safeNext('/messagerie/abc?x=1')).toBe('/messagerie/abc?x=1')
  })
  it('refuse les autres sites et les boucles', () => {
    expect(safeNext('https://pirate.example')).toBe('/')
    expect(safeNext('//pirate.example')).toBe('/')
    expect(safeNext('/\\pirate.example')).toBe('/')
    expect(safeNext('/connexion?next=/x')).toBe('/')
    expect(safeNext(null, '/profils')).toBe('/profils')
  })
})

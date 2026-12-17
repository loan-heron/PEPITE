import type { Role } from './authContext'

/** Domaine obligatoire des comptes étudiants (même règle que la base de données). */
export const SCHOOL_DOMAIN = 'lamanu-student.fr'

export const PASSWORD_MIN = 8

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())
}

export function isSchoolEmail(value: string): boolean {
  return value.trim().toLowerCase().endsWith(`@${SCHOOL_DOMAIN}`)
}

export type LoginValues = { email: string; password: string }

export type SignupValues = LoginValues & {
  role: Role
  firstName: string
  lastName: string
  company: string
}

export type FieldErrors<T> = Partial<Record<keyof T, string>>

export function validateLogin(values: LoginValues): FieldErrors<LoginValues> {
  const errors: FieldErrors<LoginValues> = {}
  if (!values.email.trim()) errors.email = 'Indiquez votre email.'
  else if (!isEmail(values.email)) errors.email = 'Adresse email invalide.'
  if (!values.password) errors.password = 'Indiquez votre mot de passe.'
  return errors
}

export function validateSignup(values: SignupValues): FieldErrors<SignupValues> {
  const errors: FieldErrors<SignupValues> = {}
  const first = values.firstName.trim()
  const last = values.lastName.trim()

  if (!first) errors.firstName = 'Indiquez votre prénom.'
  else if (first.length > 50) errors.firstName = '50 caractères maximum.'
  if (!last) errors.lastName = 'Indiquez votre nom.'
  else if (last.length > 50) errors.lastName = '50 caractères maximum.'

  if (values.role === 'recruiter') {
    const company = values.company.trim()
    if (!company) errors.company = 'Indiquez le nom de votre entreprise.'
    else if (company.length > 80) errors.company = '80 caractères maximum.'
  }

  if (!values.email.trim()) errors.email = 'Indiquez votre email.'
  else if (!isEmail(values.email)) errors.email = 'Adresse email invalide.'
  else if (values.role === 'student' && !isSchoolEmail(values.email)) {
    errors.email = `Les comptes étudiants utilisent une adresse @${SCHOOL_DOMAIN}.`
  }

  if (values.password.length < PASSWORD_MIN) {
    errors.password = `Au moins ${PASSWORD_MIN} caractères.`
  } else if (values.password.length > 72) {
    errors.password = '72 caractères maximum.'
  }
  return errors
}

/**
 * Adresse de retour après connexion (?next=...). N'accepte qu'un chemin interne,
 * pour éviter une redirection vers un autre site.
 */
export function safeNext(raw: string | null | undefined, fallback = '/'): string {
  if (!raw) return fallback
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\')) return fallback
  if (/^\/(connexion|inscription)(\/|\?|$)/.test(raw)) return fallback
  return raw
}

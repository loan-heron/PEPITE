/** Erreur dont le message est déjà prêt à être montré à l'utilisateur. */
export class UserFacingError extends Error {}

/**
 * Transforme une erreur technique (Supabase, réseau...) en message clair en français.
 * Le message d'origine part dans la console pour le débogage.
 */
export function toFrenchMessage(error: unknown, fallback = 'Une erreur est survenue. Réessayez.'): string {
  if (error instanceof UserFacingError) return error.message
  const raw =
    error instanceof Error
      ? error.message
      : typeof error === 'object' && error !== null && 'message' in error
        ? String((error as { message: unknown }).message)
        : ''
  const msg = raw.toLowerCase()

  if (raw) console.error(error)

  if (msg.includes('failed to fetch') || msg.includes('network') || msg.includes('load failed')) {
    return 'Connexion impossible. Vérifiez votre réseau et réessayez.'
  }
  if (msg.includes('invalid login credentials')) return 'Email ou mot de passe incorrect.'
  if (msg.includes('email not confirmed')) {
    return 'Confirmez d’abord votre adresse email (lien reçu par mail).'
  }
  if (msg.includes('user already registered') || msg.includes('already been registered')) {
    return 'Un compte existe déjà avec cet email.'
  }
  if (msg.includes('student_email_domain') || msg.includes('database error saving new user')) {
    return 'Les comptes étudiants utilisent une adresse @lamanu-student.fr.'
  }
  if (msg.includes('password should be') || msg.includes('weak password')) {
    return 'Mot de passe trop faible : au moins 8 caractères.'
  }
  if (msg.includes('rate limit') || msg.includes('too many') || msg.includes('only request this after')) {
    return 'Trop de tentatives. Patientez quelques minutes puis réessayez.'
  }
  if (msg.includes('invalid email') || msg.includes('unable to validate email')) {
    return 'Adresse email invalide.'
  }
  if (msg.includes('payload too large') || msg.includes('exceeded the maximum allowed size')) {
    return 'Fichier trop lourd (5 Mo maximum).'
  }
  if (msg.includes('mime type') || msg.includes('invalid_mime_type')) {
    return 'Format de fichier non accepté.'
  }
  if (msg.includes('too_many_skills')) return '30 compétences maximum.'
  if (msg.includes('jwt') || msg.includes('not authenticated')) {
    return 'Votre session a expiré. Reconnectez-vous.'
  }
  return fallback
}

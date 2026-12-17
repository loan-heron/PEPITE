import { supabase } from '../../lib/supabase'
import type { Me } from './authContext'

/** Cherche le profil de l'utilisateur connecté (étudiant ou entreprise). */
export async function fetchMe(userId: string): Promise<Me | null> {
  const [student, recruiter] = await Promise.all([
    supabase
      .from('students')
      .select('id, first_name, last_name, avatar_url')
      .eq('id', userId)
      .maybeSingle(),
    supabase
      .from('recruiters')
      .select('id, first_name, last_name, avatar_url, company')
      .eq('id', userId)
      .maybeSingle(),
  ])
  if (student.error) throw student.error
  if (recruiter.error) throw recruiter.error

  if (student.data) {
    return {
      id: student.data.id,
      role: 'student',
      firstName: student.data.first_name,
      lastName: student.data.last_name,
      avatarUrl: student.data.avatar_url,
      company: null,
    }
  }
  if (recruiter.data) {
    return {
      id: recruiter.data.id,
      role: 'recruiter',
      firstName: recruiter.data.first_name,
      lastName: recruiter.data.last_name,
      avatarUrl: recruiter.data.avatar_url,
      company: recruiter.data.company,
    }
  }
  return null
}

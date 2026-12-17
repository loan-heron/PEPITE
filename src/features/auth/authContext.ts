import type { Session } from '@supabase/supabase-js'
import { createContext } from 'react'

export type Role = 'student' | 'recruiter'

/** Profil de la personne connectée (étudiant ou entreprise). */
export type Me = {
  id: string
  role: Role
  firstName: string
  lastName: string
  avatarUrl: string | null
  company: string | null
}

export type AuthState = {
  session: Session | null
  userId: string | null
  /** null si personne n'est connecté ou si le profil est introuvable. */
  me: Me | null
  /** true tant que la session (et le profil) ne sont pas connus. */
  loading: boolean
  signOut: () => Promise<void>
  refreshMe: () => Promise<void>
}

export const AuthContext = createContext<AuthState | null>(null)

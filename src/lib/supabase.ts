import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

/** true si les variables d'environnement Supabase manquent (voir .env.example). */
export const supabaseConfigMissing = !url || !key

/**
 * Client Supabase unique de l'application.
 * La clé "publishable" est publique par conception : la sécurité repose sur les règles
 * RLS et les droits par colonne définis dans supabase/migrations.
 */
export const supabase = createClient<Database>(
  url || 'http://localhost:54321',
  key || 'cle-manquante',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  },
)

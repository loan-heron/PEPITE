import type { Session } from '@supabase/supabase-js'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { supabase } from '../../lib/supabase'
import { AuthContext, type AuthState } from './authContext'
import { fetchMe } from './fetchMe'

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [session, setSession] = useState<Session | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let active = true
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return
        setSession(data.session)
        setReady(true)
      })
      .catch(() => {
        if (active) setReady(true)
      })

    // Pas d'appel Supabase asynchrone directement dans ce callback (recommandation supabase-js).
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next)
      setReady(true)
    })
    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [])

  const userId = session?.user.id ?? null

  const meQuery = useQuery({
    queryKey: ['me', userId],
    queryFn: () => fetchMe(userId as string),
    enabled: userId !== null,
    staleTime: 5 * 60_000,
  })

  const signOut = useCallback(async () => {
    await supabase.auth.signOut({ scope: 'local' })
    setSession(null)
    queryClient.clear()
  }, [queryClient])

  const { refetch } = meQuery
  const refreshMe = useCallback(async () => {
    await refetch()
  }, [refetch])

  const value = useMemo<AuthState>(
    () => ({
      session,
      userId,
      me: userId ? (meQuery.data ?? null) : null,
      loading: !ready || (userId !== null && meQuery.isPending),
      signOut,
      refreshMe,
    }),
    [session, userId, meQuery.data, meQuery.isPending, ready, signOut, refreshMe],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

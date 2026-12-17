import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router'
import { AuthProvider } from './features/auth/AuthProvider'
import { queryClient } from './lib/queryClient'
import { supabaseConfigMissing } from './lib/supabase'
import ConfigError from './pages/ConfigError'
import { router } from './router'

export default function App() {
  if (supabaseConfigMissing) return <ConfigError />

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>
  )
}

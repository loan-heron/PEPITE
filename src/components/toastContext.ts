import { createContext, useContext } from 'react'

export type ToastAction = { label: string; to: string }

export type ToastApi = {
  /** Affiche un court message en bas de l'écran (avec un lien optionnel). */
  show: (message: string, action?: ToastAction) => void
}

export const ToastContext = createContext<ToastApi | null>(null)

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast doit être utilisé dans <ToastProvider>')
  return ctx
}

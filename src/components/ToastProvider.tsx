import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import s from './Toast.module.css'
import { ToastContext, type ToastAction, type ToastApi } from './toastContext'

type ToastItem = { id: number; message: string; action?: ToastAction }

const DURATION = 4000

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const nextId = useRef(1)
  const timers = useRef(new Map<number, number>())

  const dismiss = useCallback((id: number) => {
    setToasts((list) => list.filter((t) => t.id !== id))
    const timer = timers.current.get(id)
    if (timer) window.clearTimeout(timer)
    timers.current.delete(id)
  }, [])

  const show = useCallback(
    (message: string, action?: ToastAction) => {
      const id = nextId.current++
      // Au plus 2 messages visibles à la fois.
      setToasts((list) => [...list.slice(-1), { id, message, action }])
      timers.current.set(
        id,
        window.setTimeout(() => dismiss(id), DURATION),
      )
    },
    [dismiss],
  )

  useEffect(() => {
    const map = timers.current
    return () => {
      map.forEach((timer) => window.clearTimeout(timer))
      map.clear()
    }
  }, [])

  const api = useMemo<ToastApi>(() => ({ show }), [show])

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className={s.region} role="status" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className={s.toast}>
            <span>{toast.message}</span>
            {toast.action && (
              <Link className={s.action} to={toast.action.to} onClick={() => dismiss(toast.id)}>
                {toast.action.label}
              </Link>
            )}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

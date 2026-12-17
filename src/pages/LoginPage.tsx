import { useState, type FormEvent } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router'
import { Button } from '../components/Button'
import { PasswordField, TextField } from '../components/Field'
import { useToast } from '../components/toastContext'
import { useAuth } from '../features/auth/useAuth'
import { safeNext, validateLogin, type FieldErrors, type LoginValues } from '../features/auth/validation'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { toFrenchMessage } from '../lib/errors'
import { supabase } from '../lib/supabase'
import s from './AuthPage.module.css'

export default function LoginPage() {
  useDocumentTitle('Connexion')
  const { userId } = useAuth()
  const toast = useToast()
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))

  const [values, setValues] = useState<LoginValues>({ email: '', password: '' })
  const [errors, setErrors] = useState<FieldErrors<LoginValues>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // Déjà connecté (ou connexion réussie) : on part vers la page demandée.
  if (userId) return <Navigate to={next} replace />

  function update(key: keyof LoginValues, value: string) {
    setValues((v) => ({ ...v, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    const form = event.currentTarget
    const found = validateLogin(values)
    setErrors(found)
    setFormError(null)
    const firstInvalid = Object.keys(found)[0]
    if (firstInvalid) {
      ;(form.elements.namedItem(firstInvalid) as HTMLElement | null)?.focus()
      return
    }

    setSubmitting(true)
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: values.email.trim(),
        password: values.password,
      })
      if (error) throw error
      toast.show('Vous êtes connecté.')
    } catch (error) {
      setFormError(toFrenchMessage(error, 'Connexion impossible. Réessayez.'))
      setSubmitting(false)
    }
  }

  const signupLink = next === '/' ? '/inscription' : `/inscription?next=${encodeURIComponent(next)}`

  return (
    <div className={s.page}>
      <h1 className={s.title}>Reconnectez-vous</h1>

      <form className={s.form} onSubmit={handleSubmit} noValidate>
        <div className={s.fields}>
          <TextField
            label="Email :"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="mon.adresse@gmail.com"
            value={values.email}
            onChange={(e) => update('email', e.target.value)}
            error={errors.email}
          />
          <PasswordField
            label="Mot de passe :"
            name="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={values.password}
            onChange={(e) => update('password', e.target.value)}
            error={errors.password}
          />
        </div>

        {formError && (
          <p className={s.formError} role="alert">
            {formError}
          </p>
        )}

        <Button type="submit" variant="primary" block loading={submitting}>
          Se connecter
        </Button>
      </form>

      <Link className={s.switch} to={signupLink}>
        Créer un compte
      </Link>
    </div>
  )
}

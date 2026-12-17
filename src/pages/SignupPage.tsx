import { useState, type FormEvent } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router'
import { Button, ButtonLink } from '../components/Button'
import { PasswordField, TextField } from '../components/Field'
import { useToast } from '../components/toastContext'
import type { Role } from '../features/auth/authContext'
import { useAuth } from '../features/auth/useAuth'
import {
  PASSWORD_MIN,
  SCHOOL_DOMAIN,
  safeNext,
  validateSignup,
  type FieldErrors,
  type SignupValues,
} from '../features/auth/validation'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { toFrenchMessage } from '../lib/errors'
import { supabase } from '../lib/supabase'
import s from './AuthPage.module.css'

const ROLES: { value: Role; label: string }[] = [
  { value: 'recruiter', label: 'Une entreprise' },
  { value: 'student', label: 'Un étudiant' },
]

export default function SignupPage() {
  useDocumentTitle('Inscription')
  const { userId } = useAuth()
  const toast = useToast()
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))

  const [values, setValues] = useState<SignupValues>({
    role: 'recruiter',
    firstName: '',
    lastName: '',
    company: '',
    email: '',
    password: '',
  })
  const [errors, setErrors] = useState<FieldErrors<SignupValues>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  /** Email auquel le lien de confirmation a été envoyé (si Supabase l'exige). */
  const [sentTo, setSentTo] = useState<string | null>(null)
  /** Un étudiant qui vient de s'inscrire arrive sur son profil pour le compléter. */
  const [studentJustSignedUp, setStudentJustSignedUp] = useState(false)

  if (userId) return <Navigate to={studentJustSignedUp ? `/profil/${userId}` : next} replace />

  function update<K extends keyof SignupValues>(key: K, value: SignupValues[K]) {
    setValues((v) => ({ ...v, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    const form = event.currentTarget
    const found = validateSignup(values)
    setErrors(found)
    setFormError(null)
    const firstInvalid = Object.keys(found)[0]
    if (firstInvalid) {
      ;(form.elements.namedItem(firstInvalid) as HTMLElement | null)?.focus()
      return
    }

    setSubmitting(true)
    setStudentJustSignedUp(values.role === 'student')
    const email = values.email.trim()
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password: values.password,
        options: {
          emailRedirectTo: `${window.location.origin}/connexion`,
          data: {
            role: values.role,
            first_name: values.firstName.trim(),
            last_name: values.lastName.trim(),
            ...(values.role === 'recruiter' ? { company: values.company.trim() } : {}),
          },
        },
      })
      if (error) throw error

      // Supabase renvoie un compte « vide » si l'email est déjà pris (confirmation activée).
      if (data.user && data.user.identities?.length === 0) {
        setFormError('Un compte existe déjà avec cet email.')
        setSubmitting(false)
        return
      }
      if (!data.session) {
        setSentTo(email)
        setSubmitting(false)
        return
      }
      toast.show(`Bienvenue ${values.firstName.trim()} !`)
    } catch (error) {
      setFormError(toFrenchMessage(error, 'Inscription impossible. Réessayez.'))
      setSubmitting(false)
    }
  }

  const loginLink = next === '/' ? '/connexion' : `/connexion?next=${encodeURIComponent(next)}`

  if (sentTo) {
    return (
      <div className={s.page}>
        <h1 className={s.title}>Vérifiez votre boîte mail</h1>
        <div className={s.notice} role="status">
          <p>
            Un lien de confirmation a été envoyé à <strong>{sentTo}</strong>.
          </p>
          <p>Cliquez dessus, puis connectez-vous.</p>
        </div>
        <ButtonLink to={loginLink} variant="primary" block>
          Me connecter
        </ButtonLink>
      </div>
    )
  }

  const isStudent = values.role === 'student'

  return (
    <div className={s.page}>
      <h1 className={s.title}>Inscrivez-vous !</h1>

      <form className={s.form} onSubmit={handleSubmit} noValidate>
        <div className={s.fields}>
          <fieldset className={s.roles}>
            <legend>Vous êtes :</legend>
            <div className={s.segmented}>
              {ROLES.map((role) => (
                <label key={role.value} className={s.segment}>
                  <input
                    type="radio"
                    name="role"
                    value={role.value}
                    checked={values.role === role.value}
                    onChange={() => update('role', role.value)}
                  />
                  {role.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div className={s.row}>
            <TextField
              label="Prénom :"
              name="firstName"
              autoComplete="given-name"
              placeholder="John"
              maxLength={50}
              value={values.firstName}
              onChange={(e) => update('firstName', e.target.value)}
              error={errors.firstName}
            />
            <TextField
              label="Nom :"
              name="lastName"
              autoComplete="family-name"
              placeholder="Doe"
              maxLength={50}
              value={values.lastName}
              onChange={(e) => update('lastName', e.target.value)}
              error={errors.lastName}
            />
          </div>

          {!isStudent && (
            <TextField
              label="Entreprise :"
              name="company"
              autoComplete="organization"
              placeholder="Nom de votre entreprise"
              maxLength={80}
              value={values.company}
              onChange={(e) => update('company', e.target.value)}
              error={errors.company}
            />
          )}

          <TextField
            label="Email :"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder={isStudent ? `prenom.nom@${SCHOOL_DOMAIN}` : 'mon.adresse@gmail.com'}
            hint={isStudent ? `Adresse de l’école obligatoire (@${SCHOOL_DOMAIN}).` : undefined}
            value={values.email}
            onChange={(e) => update('email', e.target.value)}
            error={errors.email}
          />
          <PasswordField
            label="Mot de passe :"
            name="password"
            autoComplete="new-password"
            placeholder="••••••••"
            hint={`Au moins ${PASSWORD_MIN} caractères.`}
            maxLength={72}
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
          M’inscrire
        </Button>
      </form>

      <Link className={s.switch} to={loginLink}>
        Me connecter
      </Link>
    </div>
  )
}

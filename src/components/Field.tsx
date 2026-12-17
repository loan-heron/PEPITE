import {
  useId,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
  type TextareaHTMLAttributes,
} from 'react'
import s from './Field.module.css'

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string | null
  hint?: string
  /** Petit bouton dans le champ (ex. « Afficher » pour un mot de passe). */
  action?: ReactNode
  ref?: Ref<HTMLInputElement>
}

/** Champ de saisie de la maquette : libellé au-dessus, trait rose dessous, erreur en rouge. */
export function TextField({ label, error, hint, action, id, className, ref, ...rest }: TextFieldProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const hintId = hint ? `${inputId}-hint` : undefined
  const errorId = error ? `${inputId}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className={[s.field, className].filter(Boolean).join(' ')}>
      <label className={s.label} htmlFor={inputId}>
        {label}
      </label>
      <div className={action ? `${s.control} ${s.withAction}` : s.control}>
        <input
          ref={ref}
          id={inputId}
          className={s.input}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          {...rest}
        />
        {action && <span className={s.action}>{action}</span>}
      </div>
      {hint && !error && (
        <p id={hintId} className={s.hint}>
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className={s.error}>
          {error}
        </p>
      )}
    </div>
  )
}

/** Champ mot de passe avec un bouton « Afficher / Masquer ». */
export function PasswordField(props: Omit<TextFieldProps, 'type' | 'action'>) {
  const [visible, setVisible] = useState(false)
  return (
    <TextField
      {...props}
      type={visible ? 'text' : 'password'}
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      action={
        <button type="button" aria-pressed={visible} onClick={() => setVisible((v) => !v)}>
          {visible ? 'Masquer' : 'Afficher'}
        </button>
      }
    />
  )
}

type TextAreaFieldProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string
  value: string
  error?: string | null
  hint?: string
  /** Affiche « 120 / 600 » sous le champ. */
  max?: number
}

/** Zone de texte sur plusieurs lignes, avec compteur de caractères. */
export function TextAreaField({ label, error, hint, max, id, className, value, ...rest }: TextAreaFieldProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const hintId = hint ? `${inputId}-hint` : undefined
  const errorId = error ? `${inputId}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined
  const length = value.trim().length

  return (
    <div className={[s.field, className].filter(Boolean).join(' ')}>
      <label className={s.label} htmlFor={inputId}>
        {label}
      </label>
      <textarea
        id={inputId}
        className={`${s.input} ${s.textarea}`}
        value={value}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        {...rest}
      />
      <div className={s.below}>
        {error ? (
          <p id={errorId} className={s.error}>
            {error}
          </p>
        ) : hint ? (
          <p id={hintId} className={s.hint}>
            {hint}
          </p>
        ) : (
          <span />
        )}
        {max && (
          <span className={length > max ? s.counterOver : s.counter} aria-hidden="true">
            {length} / {max}
          </span>
        )}
      </div>
    </div>
  )
}

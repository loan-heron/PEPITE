import { useId, useMemo, useState, type ReactNode } from 'react'
import { Button } from '../../components/Button'
import s from './EditSheets.module.css'
import type { PickedImage } from './upload'

// --- Pastilles à choix unique ou multiple ----------------------------------------

type Choice<T> = { value: T; label: string }

type ChoiceGroupProps<T extends string | number> = {
  legend: string
  name: string
  options: readonly Choice<T>[]
  error?: string
  column?: boolean
} & (
  | { multiple?: false; value: T | null; onChange: (value: T) => void }
  | { multiple: true; value: readonly T[]; onChange: (value: T[]) => void }
)

/** Groupe de pastilles basé sur de vrais boutons radio / cases à cocher (accessible au clavier). */
export function ChoiceGroup<T extends string | number>(props: ChoiceGroupProps<T>) {
  const { legend, name, options, error, column } = props
  const errorId = useId()

  function isChecked(value: T) {
    return props.multiple ? props.value.includes(value) : props.value === value
  }

  function toggle(value: T) {
    if (props.multiple) {
      const next = props.value.includes(value) ? props.value.filter((v) => v !== value) : [...props.value, value]
      props.onChange(next)
    } else {
      props.onChange(value)
    }
  }

  return (
    <fieldset className={s.group} aria-describedby={error ? errorId : undefined}>
      <legend className={s.legend}>{legend}</legend>
      <div className={column ? s.chipsColumn : s.chips}>
        {options.map((option) => (
          <label key={String(option.value)} className={s.chip}>
            <input
              type={props.multiple ? 'checkbox' : 'radio'}
              name={name}
              checked={isChecked(option.value)}
              onChange={() => toggle(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
      {error && (
        <p id={errorId} className={s.error}>
          {error}
        </p>
      )}
    </fieldset>
  )
}

// --- Mois + année (deux listes : fiable sur tous les navigateurs) ---------------------

const MONTHS = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
]

type MonthFieldProps = {
  label: string
  /** Nom du champ (pour placer le focus en cas d'erreur). */
  name: string
  /** "AAAA-MM" ou "" */
  value: string
  onChange: (value: string) => void
  error?: string
  /** Texte de l'option vide (ex. « En cours »). */
  emptyLabel: string
}

export function MonthField({ label, name, value, onChange, error, emptyLabel }: MonthFieldProps) {
  const id = useId()
  const [year, month] = value ? value.split('-') : ['', '']
  // Brouillon : permet de choisir le mois avant l'année (et inversement).
  const [draft, setDraft] = useState({ year, month })
  const shown = value ? { year, month } : draft

  const years = useMemo(() => {
    const now = new Date().getFullYear()
    return Array.from({ length: 21 }, (_, i) => String(now + 1 - i))
  }, [])

  function update(next: { year: string; month: string }) {
    setDraft(next)
    onChange(next.year && next.month ? `${next.year}-${next.month}` : '')
  }

  return (
    <fieldset className={s.group} aria-describedby={error ? `${id}-error` : undefined}>
      <legend className={s.legend}>{label}</legend>
      <div className={s.monthRow}>
        <select
          className={s.select}
          name={name}
          aria-label={`${label} : mois`}
          value={shown.month}
          aria-invalid={error ? true : undefined}
          onChange={(e) => update({ ...shown, month: e.target.value })}
        >
          <option value="">{emptyLabel}</option>
          {MONTHS.map((name, i) => (
            <option key={name} value={String(i + 1).padStart(2, '0')}>
              {name}
            </option>
          ))}
        </select>
        <select
          className={s.select}
          aria-label={`${label} : année`}
          value={shown.year}
          aria-invalid={error ? true : undefined}
          onChange={(e) => update({ ...shown, year: e.target.value })}
        >
          <option value="">Année</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>
      {error && (
        <p id={`${id}-error`} className={s.error}>
          {error}
        </p>
      )}
    </fieldset>
  )
}

// --- Choix d'une image avec aperçu --------------------------------------------------

type ImagePickerProps = {
  label: string
  /** Image actuelle (adresse) */
  current: string | null
  picked: PickedImage | null
  removed: boolean
  onPick: (file: File) => void
  onRemove: () => void
  shape: 'round' | 'wide' | 'tall'
}

export function ImagePicker({ label, current, picked, removed, onPick, onRemove, shape }: ImagePickerProps) {
  const inputId = useId()
  const shown = picked?.url ?? (removed ? null : current)

  return (
    <div className={s.group}>
      <span className={s.legend}>{label}</span>
      <div className={s.picker}>
        <div className={`${s.preview} ${s[shape]}`}>
          {shown ? <img src={shown} alt="" /> : <span>Aucune image</span>}
        </div>
        <div className={s.pickerActions}>
          <label htmlFor={inputId} className={s.pickButton}>
            {shown ? 'Changer' : 'Choisir une image'}
          </label>
          <input
            id={inputId}
            className={s.fileInput}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) onPick(file)
              e.target.value = ''
            }}
          />
          {shown && (
            <button type="button" className={s.textButton} onClick={onRemove}>
              Retirer
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

// --- Boutons du bas des panneaux --------------------------------------------------------

export function SheetActions({ formId, saving, onCancel, label = 'Enregistrer' }: {
  formId: string
  saving: boolean
  onCancel: () => void
  label?: string
}) {
  return (
    <div className={s.actions}>
      <Button variant="outline" onClick={onCancel} disabled={saving}>
        Annuler
      </Button>
      <Button type="submit" form={formId} loading={saving}>
        {label}
      </Button>
    </div>
  )
}

/** Message d'erreur général d'un formulaire. */
export function FormError({ children }: { children: ReactNode }) {
  if (!children) return null
  return (
    <p className={s.formError} role="alert">
      {children}
    </p>
  )
}

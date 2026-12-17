import { useState, type ReactNode } from 'react'
import { Button } from '../../components/Button'
import { Sheet } from '../../components/Sheet'
import { yearLong } from '../../lib/format'
import { useStudentCount } from './api'
import {
  CONTRACTS,
  EMPTY_FILTERS,
  SPECIALTY_INFO,
  SPECIALTY_SLUGS,
  YEARS,
  countActive,
  toggleValue,
  type ProfileFilters,
} from './filters'
import s from './FilterSheet.module.css'

type FilterSheetProps = {
  open: boolean
  value: ProfileFilters
  onClose: () => void
  onApply: (filters: ProfileFilters) => void
}

/** Panneau noir « Filtres » de la maquette. Les choix ne s'appliquent qu'au clic sur « Voir ». */
export function FilterSheet({ open, ...props }: FilterSheetProps) {
  // Monté à chaque ouverture : le brouillon repart des filtres actuels.
  return open ? <FilterPanel {...props} /> : null
}

function Chip({
  selected,
  color,
  onClick,
  children,
}: {
  selected: boolean
  color: 'rose' | 'turquoise' | 'bleu'
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button type="button" className={`${s.chip} ${s[color]}`} aria-pressed={selected} onClick={onClick}>
      {children}
    </button>
  )
}

function FilterPanel({ value, onClose, onApply }: Omit<FilterSheetProps, 'open'>) {
  const [draft, setDraft] = useState<ProfileFilters>(value)
  const countQuery = useStudentCount(draft)
  const count = countQuery.data

  let applyLabel = 'Voir les profils'
  if (count === 0) applyLabel = 'Aucun profil'
  else if (count === 1) applyLabel = 'Voir 1 profil'
  else if (count !== undefined) applyLabel = `Voir ${count} profils`

  return (
    <Sheet
      open
      onClose={onClose}
      title="Filtres"
      tone="dark"
      footer={
        <>
          <Button
            variant="outlineLight"
            onClick={() => setDraft(EMPTY_FILTERS)}
            disabled={countActive(draft) === 0}
          >
            Réinitialiser
          </Button>
          <Button variant="primary" onClick={() => onApply(draft)} disabled={count === 0}>
            {applyLabel}
          </Button>
        </>
      }
    >
      <div className={s.section} role="group" aria-labelledby="filtre-annees">
        <h3 id="filtre-annees" className={s.label}>
          Années d’études
        </h3>
        <div className={s.years}>
          {YEARS.map((year) => (
            <Chip
              key={year}
              color="bleu"
              selected={draft.years.includes(year)}
              onClick={() => setDraft((d) => ({ ...d, years: toggleValue(d.years, year).sort((a, b) => a - b) }))}
            >
              {yearLong(year)}
            </Chip>
          ))}
        </div>
      </div>

      <div className={s.section} role="group" aria-labelledby="filtre-specialites">
        <h3 id="filtre-specialites" className={s.label}>
          Spécialités
        </h3>
        <div className={s.column}>
          {SPECIALTY_SLUGS.map((slug) => (
            <Chip
              key={slug}
              color={SPECIALTY_INFO[slug].color}
              selected={draft.specialties.includes(slug)}
              onClick={() =>
                setDraft((d) => ({
                  ...d,
                  specialties: SPECIALTY_SLUGS.filter((x) => toggleValue(d.specialties, slug).includes(x)),
                }))
              }
            >
              {SPECIALTY_INFO[slug].name}
            </Chip>
          ))}
        </div>
      </div>

      <div className={s.section} role="group" aria-labelledby="filtre-contrat">
        <h3 id="filtre-contrat" className={s.label}>
          Type de contrat
        </h3>
        <div className={s.wrap}>
          {CONTRACTS.map((contract) => (
            <Chip
              key={contract}
              color="bleu"
              selected={draft.contracts.includes(contract)}
              onClick={() =>
                setDraft((d) => ({
                  ...d,
                  contracts: CONTRACTS.filter((x) => toggleValue(d.contracts, contract).includes(x)),
                }))
              }
            >
              {contract === 'stage' ? 'Stage' : 'Alternance'}
            </Chip>
          ))}
        </div>
      </div>

      {countQuery.isError && (
        <p className={s.status} role="status">
          Impossible de compter les profils pour l’instant.
        </p>
      )}
    </Sheet>
  )
}

import { useMemo, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import filterIcon from '../assets/icons/icon-filter.svg'
import { Button } from '../components/Button'
import { EmptyState, ErrorState, Loader } from '../components/States'
import { useToast } from '../components/toastContext'
import { useAuth } from '../features/auth/useAuth'
import { useFavoriteIds, useToggleFavorite } from '../features/favorites/useFavorites'
import { cardName, useStudentCards, type StudentCardData } from '../features/students/api'
import { FilterSheet } from '../features/students/FilterSheet'
import {
  EMPTY_FILTERS,
  countActive,
  filtersKey,
  readFilters,
  readView,
  writeFilters,
  type ProfileFilters,
  type ProfilesView,
} from '../features/students/filters'
import { GridCard } from '../features/students/StudentCard'
import { SwipeDeck } from '../features/students/SwipeDeck'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import s from './ProfilesPage.module.css'

export default function ProfilesPage() {
  useDocumentTitle('Profils')
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const filters = useMemo(() => readFilters(params), [params])
  const view = readView(params)
  const activeCount = countActive(filters)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const { userId } = useAuth()
  const toast = useToast()
  const cardsQuery = useStudentCards(filters)
  const favorites = useFavoriteIds()
  const toggleFavorite = useToggleFavorite()
  const loginHintShown = useRef(false)

  const loginLink = `/connexion?next=${encodeURIComponent(location.pathname + location.search)}`

  function askLogin() {
    toast.show('Connectez-vous pour garder vos coups de cœur.', { label: 'Se connecter', to: loginLink })
  }

  function setView(next: ProfilesView) {
    const updated = new URLSearchParams(params)
    if (next === 'grille') updated.set('vue', 'grille')
    else updated.delete('vue')
    setParams(updated, { replace: true })
  }

  function applyFilters(next: ProfileFilters) {
    setFiltersOpen(false)
    setParams(writeFilters(params, next), { replace: true })
  }

  function handleLike(card: StudentCardData) {
    if (!userId) {
      // Une seule fois par visite, pour ne pas gêner le swipe.
      if (!loginHintShown.current) {
        loginHintShown.current = true
        askLogin()
      }
      return
    }
    if (!favorites.has(card.id)) {
      toggleFavorite.mutate({ studentId: card.id, favorite: true })
      toast.show(`${cardName(card.firstName, card.lastName)} ajouté(e) à vos favoris.`)
    }
  }

  function handleToggleFavorite(card: StudentCardData) {
    if (!userId) {
      askLogin()
      return
    }
    const favorite = !favorites.has(card.id)
    toggleFavorite.mutate({ studentId: card.id, favorite })
    toast.show(favorite ? 'Ajouté à vos favoris.' : 'Retiré de vos favoris.')
  }

  let content
  if (cardsQuery.isPending) {
    content = <Loader label="Chargement des profils…" />
  } else if (cardsQuery.isError) {
    content = <ErrorState error={cardsQuery.error} onRetry={() => cardsQuery.refetch()} />
  } else if (cardsQuery.data.length === 0) {
    content = activeCount ? (
      <EmptyState title="Aucun profil ne correspond" text="Essayez avec moins de filtres.">
        <Button variant="dark" onClick={() => applyFilters(EMPTY_FILTERS)}>
          Effacer les filtres
        </Button>
      </EmptyState>
    ) : (
      <EmptyState title="Aucun profil pour l’instant" text="Les étudiants arrivent bientôt, revenez vite !" />
    )
  } else if (view === 'grille') {
    const total = cardsQuery.data.length
    content = (
      <>
        <p className={s.count} role="status">
          {total === 1 ? '1 profil' : `${total} profils`}
        </p>
        <ul className={s.grid}>
          {cardsQuery.data.map((card) => (
            <li key={card.id}>
              <GridCard card={card} />
            </li>
          ))}
        </ul>
      </>
    )
  } else {
    const key = filtersKey(filters)
    content = (
      <SwipeDeck
        key={key}
        deckKey={key}
        cards={cardsQuery.data}
        favorites={favorites}
        onLike={handleLike}
        onToggleFavorite={handleToggleFavorite}
        onShowGrid={() => setView('grille')}
      />
    )
  }

  return (
    <div className={s.page}>
      <h1 className="sr-only">Profils des étudiants</h1>

      <div className={s.toolbar}>
        <button
          type="button"
          className={s.filterButton}
          onClick={() => setFiltersOpen(true)}
          aria-haspopup="dialog"
          aria-label={activeCount ? `Filtrer (${activeCount} filtre(s) actif(s))` : 'Filtrer'}
        >
          <img src={filterIcon} alt="" width={18} height={14} />
          <span>Filtrer</span>
          {activeCount > 0 && (
            <span className={s.badge} aria-hidden="true">
              {activeCount}
            </span>
          )}
        </button>

        {view === 'swipe' ? (
          <button
            type="button"
            className={s.viewButton}
            onClick={() => setView('grille')}
            aria-label="Afficher en grille"
          >
            <span className={s.gridIcon} aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </span>
          </button>
        ) : (
          <button
            type="button"
            className={s.viewButton}
            onClick={() => setView('swipe')}
            aria-label="Afficher en cartes à swiper"
          >
            <span className={s.cardIcon} aria-hidden="true" />
          </button>
        )}
      </div>

      {content}

      <FilterSheet
        open={filtersOpen}
        value={filters}
        onClose={() => setFiltersOpen(false)}
        onApply={applyFilters}
      />
    </div>
  )
}

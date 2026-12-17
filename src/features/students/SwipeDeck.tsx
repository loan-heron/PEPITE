import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import nextIcon from '../../assets/icons/icon-next.svg'
import passIcon from '../../assets/icons/icon-pass.svg'
import { Button } from '../../components/Button'
import { EmptyState } from '../../components/States'
import { cardName, type StudentCardData } from './api'
import { SwipeCard } from './StudentCard'
import s from './SwipeDeck.module.css'

/** Distance (px) à partir de laquelle un glissement compte comme un choix. */
const THRESHOLD = 90
const LEAVE_MS = 260

type Decision = 'like' | 'pass'

type SwipeDeckProps = {
  cards: StudentCardData[]
  /** Identifie le paquet (filtres) pour retrouver sa position en revenant sur la page. */
  deckKey: string
  favorites: ReadonlySet<string>
  onLike: (card: StudentCardData) => void
  onToggleFavorite: (card: StudentCardData) => void
  onShowGrid: () => void
}

function storageKey(deckKey: string) {
  return `pepite:swipe:${deckKey}`
}

function readIndex(deckKey: string, max: number): number {
  try {
    const value = Number(sessionStorage.getItem(storageKey(deckKey)))
    return Number.isInteger(value) && value >= 0 && value <= max ? value : 0
  } catch {
    return 0
  }
}

function writeIndex(deckKey: string, index: number) {
  try {
    sessionStorage.setItem(storageKey(deckKey), String(index))
  } catch {
    // Navigation privée : on ne retient simplement pas la position.
  }
}

function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

/**
 * Paquet de cartes : glisser à droite = coup de cœur, à gauche = passer.
 * Les deux boutons ronds et les flèches du clavier font la même chose.
 */
export function SwipeDeck({ cards, deckKey, favorites, onLike, onToggleFavorite, onShowGrid }: SwipeDeckProps) {
  const [index, setIndex] = useState(() => readIndex(deckKey, cards.length))
  const [expanded, setExpanded] = useState(false)
  const [dx, setDx] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [leaving, setLeaving] = useState<Decision | null>(null)

  const dxRef = useRef(0)
  const gesture = useRef<{ id: number; x: number; y: number; horizontal: boolean | null } | null>(null)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => writeIndex(deckKey, index), [deckKey, index])
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const current = cards[index]
  const next = cards[index + 1]

  function setOffset(value: number) {
    dxRef.current = value
    setDx(value)
  }

  function decide(decision: Decision) {
    if (!current || leaving) return
    setExpanded(false)
    setDragging(false)
    setLeaving(decision)
    if (decision === 'like') onLike(current)
    timer.current = window.setTimeout(
      () => {
        setLeaving(null)
        setOffset(0)
        setIndex((i) => i + 1)
      },
      prefersReducedMotion() ? 0 : LEAVE_MS,
    )
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (leaving || (event.pointerType === 'mouse' && event.button !== 0)) return
    // Les boutons et liens de la carte gardent leur comportement normal.
    if ((event.target as Element).closest('a, button')) return
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, horizontal: null }
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const g = gesture.current
    if (!g || g.id !== event.pointerId) return
    const moveX = event.clientX - g.x
    const moveY = event.clientY - g.y
    if (g.horizontal === null) {
      if (Math.abs(moveX) < 8 && Math.abs(moveY) < 8) return
      g.horizontal = Math.abs(moveX) > Math.abs(moveY)
      if (!g.horizontal) {
        // Geste vertical : on laisse la page défiler.
        gesture.current = null
        return
      }
      event.currentTarget.setPointerCapture(event.pointerId)
      setDragging(true)
    }
    setOffset(moveX)
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    const g = gesture.current
    gesture.current = null
    if (!g || g.id !== event.pointerId) return
    if (g.horizontal === null) {
      setExpanded((value) => !value) // simple toucher
      return
    }
    setDragging(false)
    if (dxRef.current > THRESHOLD) decide('like')
    else if (dxRef.current < -THRESHOLD) decide('pass')
    else setOffset(0)
  }

  function handlePointerCancel() {
    gesture.current = null
    setDragging(false)
    setOffset(0)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      decide('like')
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      decide('pass')
    } else if ((event.key === 'Enter' || event.key === ' ') && event.target === event.currentTarget) {
      event.preventDefault()
      setExpanded((value) => !value)
    }
  }

  if (!current) {
    return (
      <EmptyState
        title="Vous avez vu tous les profils"
        text="Recommencez le paquet ou passez en vue grille pour tout voir d’un coup."
      >
        <Button variant="dark" onClick={() => setIndex(0)}>
          Recommencer
        </Button>
        <Button variant="outline" onClick={onShowGrid}>
          Vue grille
        </Button>
      </EmptyState>
    )
  }

  const offset = leaving === 'like' ? 480 : leaving === 'pass' ? -480 : dx
  const rotation = offset / 18
  const likeOpacity = leaving === 'like' ? 1 : Math.min(Math.max(dx / THRESHOLD, 0), 1)
  const passOpacity = leaving === 'pass' ? 1 : Math.min(Math.max(-dx / THRESHOLD, 0), 1)
  const currentName = cardName(current.firstName, current.lastName)

  return (
    <section className={s.deck} aria-label="Profils à découvrir">
      <p className="sr-only" aria-live="polite">
        {`Profil ${index + 1} sur ${cards.length} : ${currentName}`}
      </p>

      <div className={s.stack}>
        {next && (
          <div key={next.id} className={`${s.slot} ${s.under}`} aria-hidden="true">
            <SwipeCard card={next} expanded={false} favorite={favorites.has(next.id)} onToggleFavorite={() => {}} inert />
          </div>
        )}

        <div
          key={current.id}
          className={[s.slot, s.top, dragging && s.dragging].filter(Boolean).join(' ')}
          style={{
            transform: `translateX(${offset}px) rotate(${rotation}deg)`,
            opacity: leaving ? 0 : 1,
          }}
          tabIndex={0}
          role="group"
          aria-roledescription="carte"
          aria-label={`${currentName}. Flèche droite : coup de cœur, flèche gauche : passer, Entrée : détails.`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onKeyDown={handleKeyDown}
        >
          <span className={`${s.stamp} ${s.stampLike}`} style={{ opacity: likeOpacity }} aria-hidden="true">
            J’aime
          </span>
          <span className={`${s.stamp} ${s.stampPass}`} style={{ opacity: passOpacity }} aria-hidden="true">
            Passer
          </span>
          <SwipeCard
            card={current}
            expanded={expanded}
            favorite={favorites.has(current.id)}
            onToggleFavorite={() => onToggleFavorite(current)}
          />
        </div>
      </div>

      <div className={s.actions}>
        <button
          type="button"
          className={s.action}
          onClick={() => decide('pass')}
          disabled={leaving !== null}
          aria-label={`Passer ${currentName}`}
        >
          <img src={passIcon} alt="" width={64} height={64} />
        </button>
        <button
          type="button"
          className={s.action}
          onClick={() => decide('like')}
          disabled={leaving !== null}
          aria-label={`Coup de cœur pour ${currentName}`}
        >
          <img src={nextIcon} alt="" width={64} height={64} />
        </button>
      </div>
      <p className={s.hint}>Touchez la carte pour en savoir plus.</p>
    </section>
  )
}

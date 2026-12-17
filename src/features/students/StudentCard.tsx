import { Link } from 'react-router'
import starIcon from '../../assets/icons/icon-star.svg'
import starActiveIcon from '../../assets/icons/icon-star-active.svg'
import { Avatar } from '../../components/Avatar'
import { ProjectCover } from '../../components/ProjectCover'
import { contractSentence } from '../../lib/format'
import { cardName, cardSubtitle, type StudentCardData } from './api'
import s from './StudentCard.module.css'

type FavoriteButtonProps = {
  active: boolean
  name: string
  onToggle: () => void
  className?: string
}

/** Étoile de la maquette : ajoute / retire des favoris. */
export function FavoriteButton({ active, name, onToggle, className }: FavoriteButtonProps) {
  return (
    <button
      type="button"
      className={[s.star, className].filter(Boolean).join(' ')}
      aria-pressed={active}
      aria-label={active ? `Retirer ${name} des favoris` : `Ajouter ${name} aux favoris`}
      onClick={onToggle}
    >
      <img src={active ? starActiveIcon : starIcon} alt="" width={26} height={26} draggable={false} />
    </button>
  )
}

type SwipeCardProps = {
  card: StudentCardData
  expanded: boolean
  favorite: boolean
  onToggleFavorite: () => void
  /** Carte du dessous (décor) : pas de boutons actifs. */
  inert?: boolean
}

/** Carte noire du mode swipe ; un toucher l'agrandit (contrat, accroche, « Voir le profil »). */
export function SwipeCard({ card, expanded, favorite, onToggleFavorite, inert = false }: SwipeCardProps) {
  const name = cardName(card.firstName, card.lastName)
  const contract = contractSentence(card.contractTypes, card.internshipMonths)

  return (
    <div className={expanded ? `${s.card} ${s.expanded}` : s.card} inert={inert}>
      <div className={s.media}>
        <ProjectCover
          url={card.cover?.url}
          title={card.cover?.title}
          color={card.specialty?.color ?? 'rose'}
          eager
        />
        <FavoriteButton active={favorite} name={name} onToggle={onToggleFavorite} />
      </div>

      <div className={s.body}>
        <div className={s.identity}>
          <Avatar
            src={card.avatarUrl}
            firstName={card.firstName}
            lastName={card.lastName}
            size={34}
            tone="light"
          />
          <h2 className={s.name}>{name}</h2>
        </div>
        <p className={s.subtitle}>{cardSubtitle(card)}</p>

        {expanded && (
          <div className={s.more}>
            {contract && <p className={s.contract}>{contract}</p>}
            {card.tagline && <p className={s.tagline}>{card.tagline}</p>}
            <Link className={s.profileLink} to={`/profil/${card.id}`}>
              Voir le profil
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

/** Petite carte de la vue grille (toute la carte ouvre le profil). */
export function GridCard({ card }: { card: StudentCardData }) {
  const name = cardName(card.firstName, card.lastName)
  return (
    <Link className={s.gridCard} to={`/profil/${card.id}`} aria-label={`${name}, ${cardSubtitle(card)}`}>
      <div className={s.gridMedia}>
        <ProjectCover
          url={card.cover?.url}
          title={card.cover?.title}
          color={card.specialty?.color ?? 'rose'}
          fit="contain"
          fallbackSize={13}
        />
      </div>
      <div className={s.gridIdentity}>
        <Avatar
          src={card.avatarUrl}
          firstName={card.firstName}
          lastName={card.lastName}
          size={25}
          tone="light"
        />
        <span className={s.gridName}>{name}</span>
      </div>
      <span className={s.gridSubtitle}>{cardSubtitle(card)}</span>
    </Link>
  )
}

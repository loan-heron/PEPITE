import { useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import bulletIcon from '../assets/icons/bullet.svg'
import buildingIcon from '../assets/icons/icon-building.svg'
import downloadIcon from '../assets/icons/icon-download.svg'
import fileIcon from '../assets/icons/icon-file.svg'
import mailIcon from '../assets/icons/icon-mail.svg'
import pencilPinkIcon from '../assets/icons/icon-pencil-pink.svg'
import pencilIcon from '../assets/icons/icon-pencil.svg'
import phoneIcon from '../assets/icons/icon-phone.svg'
import pinIcon from '../assets/icons/icon-pin.svg'
import plusIcon from '../assets/icons/icon-plus.svg'
import trashIcon from '../assets/icons/icon-trash.svg'
import { Avatar } from '../components/Avatar'
import { Button, ButtonLink } from '../components/Button'
import { buttonClass } from '../components/buttonClass'
import { ProjectCover } from '../components/ProjectCover'
import { EmptyState, ErrorState, Loader } from '../components/States'
import { useToast } from '../components/toastContext'
import { useAuth } from '../features/auth/useAuth'
import { useFavoriteIds, useToggleFavorite } from '../features/favorites/useFavorites'
import { startConversation } from '../features/messages/api'
import {
  deleteExperience,
  useProfileAction,
  useStudentContact,
  useStudentProfile,
  type Experience,
  type StudentProfile,
} from '../features/profile/api'
import {
  BioSheet,
  ExperienceSheet,
  InfoSheet,
  LinksSheet,
  ProjectsSheet,
  SkillsSheet,
} from '../features/profile/EditSheets'
import { cardName, cardSubtitle, useStudentCards } from '../features/students/api'
import { EMPTY_FILTERS, SPECIALTY_SLUGS } from '../features/students/filters'
import { FavoriteButton, GridCard } from '../features/students/StudentCard'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { toFrenchMessage } from '../lib/errors'
import { contractSentence, isUuid, periodLabel, prettyUrl } from '../lib/format'
import NotFoundPage from './NotFoundPage'
import s from './StudentProfilePage.module.css'

type OpenSheet =
  | { kind: 'info' }
  | { kind: 'links' }
  | { kind: 'bio' }
  | { kind: 'skills' }
  | { kind: 'projects' }
  | { kind: 'experience'; experience?: Experience }

export default function StudentProfilePage() {
  const { id = '' } = useParams()
  const valid = isUuid(id)
  const query = useStudentProfile(valid ? id : null)
  const profile = query.data
  useDocumentTitle(!valid ? 'Page introuvable' : profile ? cardName(profile.firstName, profile.lastName) : 'Profil')

  if (!valid) return <NotFoundPage />
  if (query.isPending) return <Loader label="Chargement du profil…" />
  if (query.isError) return <ErrorState error={query.error} onRetry={() => query.refetch()} />
  if (!profile) {
    return (
      <EmptyState title="Profil introuvable" text="Ce profil n’existe pas ou a été supprimé.">
        <ButtonLink to="/profils" variant="dark">
          Explorer les profils
        </ButtonLink>
      </EmptyState>
    )
  }
  return <ProfileView profile={profile} />
}

function ProfileView({ profile }: { profile: StudentProfile }) {
  const { userId, me } = useAuth()
  const location = useLocation()
  const toast = useToast()
  const navigate = useNavigate()
  const [contacting, setContacting] = useState(false)
  const isOwner = userId === profile.id
  const isRecruiter = me?.role === 'recruiter'
  const [expanded, setExpanded] = useState(false)
  const [sheet, setSheet] = useState<OpenSheet | null>(null)
  const closeSheet = () => setSheet(null)

  const favorites = useFavoriteIds()
  const toggleFavorite = useToggleFavorite()
  const contact = useStudentContact(profile.id, isOwner || isRecruiter)
  const removeExperience = useProfileAction((xp: Experience) => deleteExperience(xp.id))

  const name = cardName(profile.firstName, profile.lastName)
  const loginLink = `/connexion?next=${encodeURIComponent(location.pathname)}`
  const looking = contractSentence(profile.contractTypes, profile.internshipMonths)
  const incomplete = !profile.specialty || !profile.studyYear
  // Le propriétaire voit tout ; un visiteur déplie « En savoir plus ».
  const hasMore = profile.experiences.length > 0 || profile.skills.length > 0
  const showMore = isOwner || expanded

  function handleFavorite() {
    if (!userId) {
      toast.show('Connectez-vous pour garder vos coups de cœur.', { label: 'Se connecter', to: loginLink })
      return
    }
    const active = favorites.has(profile.id)
    toggleFavorite.mutate({ studentId: profile.id, favorite: !active })
    toast.show(active ? `${name} retiré(e) de vos favoris.` : `${name} ajouté(e) à vos favoris.`)
  }

  async function handleContact() {
    if (!userId) {
      toast.show('Connectez-vous avec un compte entreprise pour écrire à cet étudiant.', {
        label: 'Se connecter',
        to: loginLink,
      })
      return
    }
    setContacting(true)
    try {
      const conversationId = await startConversation(profile.id)
      navigate(`/messagerie/${conversationId}`)
    } catch (error) {
      setContacting(false)
      toast.show(toFrenchMessage(error, 'Impossible d’ouvrir la conversation. Réessayez.'))
    }
  }

  async function handleDeleteExperience(xp: Experience) {
    if (!window.confirm(`Supprimer l’expérience « ${xp.jobTitle} » ? Cette action est définitive.`)) return
    try {
      await removeExperience.mutateAsync(xp)
      toast.show('Expérience supprimée.')
    } catch (error) {
      toast.show(toFrenchMessage(error, 'Suppression impossible. Réessayez.'))
    }
  }

  const links: { label: string; href: string | null; text: string; download?: boolean }[] = [
    { label: 'Portfolio', href: profile.portfolioUrl, text: prettyUrl(profile.portfolioUrl ?? '') },
    { label: 'CV', href: profile.cvUrl, text: profile.cvName ?? 'Télécharger le CV', download: true },
    { label: 'LinkedIn', href: profile.linkedinUrl, text: prettyUrl(profile.linkedinUrl ?? '') },
    { label: 'GitHub', href: profile.githubUrl, text: prettyUrl(profile.githubUrl ?? '') },
    { label: 'Site internet', href: profile.websiteUrl, text: prettyUrl(profile.websiteUrl ?? '') },
  ].filter((link) => link.href)

  return (
    <article className={s.page}>
      {/* ---------- En-tête : bannière, photo, nom ---------- */}
      <header className={s.hero}>
        <div className={s.banner}>
          {profile.bannerUrl && <img src={profile.bannerUrl} alt="" />}
          {!isOwner && (
            <FavoriteButton
              className={s.star}
              active={favorites.has(profile.id)}
              name={name}
              onToggle={handleFavorite}
            />
          )}
        </div>
        <div className={s.identity}>
          <Avatar
            className={s.avatar}
            src={profile.avatarUrl}
            firstName={profile.firstName}
            lastName={profile.lastName}
            size={91}
            tone="dark"
          />
          <div className={s.names}>
            <h1 className={s.name}>{name}</h1>
            <p className={s.subtitle}>{cardSubtitle(profile)}</p>
          </div>
        </div>
        {!isOwner && (!userId || isRecruiter) && (
          <Button variant="primary" block className={s.contact} onClick={handleContact} loading={contacting}>
            Contacter
          </Button>
        )}
      </header>

      {isOwner && incomplete && (
        <div className={s.notice} role="status">
          <p>
            Complétez votre profil (spécialité et année) pour apparaître dans <strong>Explorer les profils</strong>.
          </p>
          <button type="button" className={buttonClass({ variant: 'blue', size: 'sm' })} onClick={() => setSheet({ kind: 'info' })}>
            Compléter
          </button>
        </div>
      )}

      {/* ---------- Recherche, coordonnées, liens ---------- */}
      <div className={s.infos}>
        {looking && <p className={s.looking}>{looking}</p>}
        {profile.tagline && <p className={s.tagline}>{profile.tagline}</p>}

        <ul className={s.contact}>
          {profile.city && (
            <li>
              <img src={pinIcon} alt="" width={14} height={14} />
              {profile.city}
            </li>
          )}
          {contact.data?.email && (
            <li>
              <img src={mailIcon} alt="" width={14} height={14} />
              <a href={`mailto:${contact.data.email}`}>{contact.data.email}</a>
            </li>
          )}
          {contact.data?.phone && (
            <li>
              <img src={phoneIcon} alt="" width={14} height={14} />
              <a href={`tel:${contact.data.phone.replace(/[^\d+]/g, '')}`}>{contact.data.phone}</a>
            </li>
          )}
        </ul>
        {!userId && (
          <p className={s.hint}>
            <Link to={loginLink}>Connectez-vous</Link> avec un compte entreprise pour voir l’email et le téléphone.
          </p>
        )}
        {isOwner && <p className={s.hint}>Email et téléphone visibles uniquement par les entreprises connectées.</p>}

        {links.length > 0 && (
          <ul className={s.links}>
            {links.map((link) => (
              <li key={link.label}>
                {link.label} :{' '}
                <a href={link.href as string} target="_blank" rel="noopener noreferrer">
                  {link.download && <img src={fileIcon} alt="" width={14} height={14} />}
                  {link.text}
                  {link.download && <img src={downloadIcon} alt="" width={14} height={14} />}
                </a>
              </li>
            ))}
          </ul>
        )}

        {isOwner && (
          <div className={s.ownerRow}>
            <EditButton label="Mes infos" onClick={() => setSheet({ kind: 'info' })} />
            <EditButton label="Liens et CV" onClick={() => setSheet({ kind: 'links' })} />
          </div>
        )}
      </div>

      {/* ---------- Biographie, expériences, compétences ---------- */}
      <div className={s.sections}>
        <Section
          title="Biographie"
          action={isOwner && <EditButton label="Modifier" ariaLabel="Modifier la biographie" onClick={() => setSheet({ kind: 'bio' })} />}
        >
          {profile.bio ? (
            <p className={s.bio}>{profile.bio}</p>
          ) : (
            <p className={s.empty}>{isOwner ? 'Présentez-vous en quelques lignes.' : 'Pas encore de biographie.'}</p>
          )}
        </Section>

        {showMore && (
          <div id="profil-details" className={s.sections}>
            {(isOwner || profile.experiences.length > 0) && (
              <section className={s.section} aria-labelledby="titre-experiences">
                <div className={s.xpTitle}>
                  <h2 id="titre-experiences" className={s.sectionTitle}>
                    Expériences
                  </h2>
                  {isOwner && (
                    <button
                      type="button"
                      className={buttonClass({ variant: 'blue', size: 'sm', className: s.add })}
                      onClick={() => setSheet({ kind: 'experience' })}
                    >
                      <img src={plusIcon} alt="" width={16} height={16} />
                      Ajouter
                    </button>
                  )}
                </div>
                {profile.experiences.length === 0 && (
                  <>
                    <div className={s.separator} />
                    <p className={s.empty}>Ajoutez vos stages, jobs étudiants ou missions.</p>
                  </>
                )}
                {profile.experiences.map((xp) => (
                  <ExperienceItem
                    key={xp.id}
                    experience={xp}
                    owner={isOwner}
                    onEdit={() => setSheet({ kind: 'experience', experience: xp })}
                    onDelete={() => handleDeleteExperience(xp)}
                  />
                ))}
              </section>
            )}

            {(isOwner || profile.skills.length > 0) && (
              <Section title="Compétences & outils">
                {isOwner && (
                  <EditButton label="Modifier" ariaLabel="Modifier les compétences" block onClick={() => setSheet({ kind: 'skills' })} />
                )}
                {profile.skills.length ? (
                  <ul className={s.skills}>
                    {profile.skills.map((skill) => (
                      <li key={skill}>
                        <img src={bulletIcon} alt="" width={8} height={8} />
                        {skill}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className={s.empty}>Listez vos logiciels et savoir-faire.</p>
                )}
              </Section>
            )}
          </div>
        )}

        {!isOwner && hasMore && (
          <button
            type="button"
            className={s.more}
            aria-expanded={expanded}
            aria-controls="profil-details"
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded ? 'Voir moins' : 'En savoir plus'}
          </button>
        )}

        {/* ---------- Projets phare ---------- */}
        {(isOwner || profile.projects.length > 0) && (
          <section className={s.section} aria-labelledby="titre-projets">
            <div className={s.projectsTitle}>
              <h2 id="titre-projets" className={s.sectionTitle}>
                Projets phare
              </h2>
              {isOwner && (
                <button
                  type="button"
                  className={s.iconButton}
                  aria-label="Gérer mes projets"
                  onClick={() => setSheet({ kind: 'projects' })}
                >
                  <img src={pencilIcon} alt="" width={16} height={16} />
                </button>
              )}
            </div>
            {profile.projects.length === 0 && (
              <p className={s.empty}>Ajoutez vos plus beaux projets : ils s’affichent sur votre carte.</p>
            )}
            {profile.projects.map((project) => (
              <figure key={project.id} className={s.project}>
                {project.coverUrl ? (
                  <img className={s.projectImage} src={project.coverUrl} alt={project.title} loading="lazy" />
                ) : (
                  <div className={s.projectFallback}>
                    <ProjectCover url={null} title={project.title} color={profile.specialty?.color ?? 'rose'} />
                  </div>
                )}
                <figcaption className={s.projectText}>
                  <span className={s.projectTitle}>{project.title}</span>
                  {project.description && <span className={s.projectDesc}>{project.description}</span>}
                  {(project.projectUrl || project.repoUrl) && (
                    <span className={s.projectLinks}>
                      {project.projectUrl && (
                        <a href={project.projectUrl} target="_blank" rel="noopener noreferrer">
                          Voir le projet
                        </a>
                      )}
                      {project.repoUrl && (
                        <a href={project.repoUrl} target="_blank" rel="noopener noreferrer">
                          Voir le code
                        </a>
                      )}
                    </span>
                  )}
                </figcaption>
              </figure>
            ))}
            {profile.portfolioUrl && (
              <a className={s.portfolio} href={profile.portfolioUrl} target="_blank" rel="noopener noreferrer">
                Voir le portfolio
              </a>
            )}
          </section>
        )}
      </div>

      {!isOwner && profile.specialty && <Suggestions profile={profile} />}

      {sheet?.kind === 'info' && <InfoSheet profile={profile} onClose={closeSheet} />}
      {sheet?.kind === 'links' && <LinksSheet profile={profile} onClose={closeSheet} />}
      {sheet?.kind === 'bio' && <BioSheet profile={profile} onClose={closeSheet} />}
      {sheet?.kind === 'skills' && <SkillsSheet profile={profile} onClose={closeSheet} />}
      {sheet?.kind === 'projects' && <ProjectsSheet profile={profile} onClose={closeSheet} />}
      {sheet?.kind === 'experience' && (
        <ExperienceSheet profile={profile} experience={sheet.experience} onClose={closeSheet} />
      )}
    </article>
  )
}

function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className={s.section} aria-label={title}>
      <div className={s.sectionHead}>
        <h2 className={s.sectionTitle}>{title}</h2>
        {action}
      </div>
      <div className={s.separator} />
      {children}
    </section>
  )
}

function EditButton({
  label,
  ariaLabel,
  block,
  onClick,
}: {
  label: string
  ariaLabel?: string
  block?: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      className={buttonClass({ variant: 'outlinePink', block, className: s.edit })}
      aria-label={ariaLabel}
      onClick={onClick}
    >
      <img src={pencilPinkIcon} alt="" width={16} height={16} />
      {label}
    </button>
  )
}

function ExperienceItem({
  experience,
  owner,
  onEdit,
  onDelete,
}: {
  experience: Experience
  owner: boolean
  onEdit: () => void
  onDelete: () => void
}) {
  const period = periodLabel(experience.startDate, experience.endDate)
  return (
    <div className={s.xp}>
      <div className={s.separator} />
      <div className={s.xpHead}>
        <h3 className={s.xpJob}>{experience.jobTitle}</h3>
        {owner && (
          <div className={s.xpActions}>
            <button type="button" className={s.iconButton} aria-label={`Modifier ${experience.jobTitle}`} onClick={onEdit}>
              <img src={pencilIcon} alt="" width={16} height={16} />
            </button>
            <button
              type="button"
              className={`${s.iconButton} ${s.iconDanger}`}
              aria-label={`Supprimer ${experience.jobTitle}`}
              onClick={onDelete}
            >
              <img src={trashIcon} alt="" width={16} height={16} />
            </button>
          </div>
        )}
      </div>
      <div className={s.xpCompany}>
        <p className={s.xpLabel}>Entreprise</p>
        <p className={s.company}>
          <span className={s.companyLogo}>
            <img src={buildingIcon} alt="" width={16} height={16} />
          </span>
          {experience.companyUrl ? (
            <a className={s.companyName} href={experience.companyUrl} target="_blank" rel="noopener noreferrer">
              {experience.company}
            </a>
          ) : (
            <span className={s.companyName}>{experience.company}</span>
          )}
          {experience.location && <span className={s.location}>· {experience.location}</span>}
        </p>
      </div>
      {period && <p className={s.period}>{period}</p>}
      {experience.description && <p className={s.xpDesc}>{experience.description}</p>}
    </div>
  )
}

/** Deux autres profils de la même spécialité. */
function Suggestions({ profile }: { profile: StudentProfile }) {
  const slug = profile.specialty?.slug
  const specialties = SPECIALTY_SLUGS.filter((known) => known === slug)
  const query = useStudentCards({ ...EMPTY_FILTERS, specialties }, { enabled: specialties.length > 0 })
  const others = (query.data ?? []).filter((card) => card.id !== profile.id).slice(0, 2)
  if (!others.length) return null

  return (
    <section className={s.suggestions} aria-labelledby="titre-suggestions">
      <h2 id="titre-suggestions" className={s.sectionTitle}>
        Suggestions
      </h2>
      <ul className={s.suggestionGrid}>
        {others.map((card) => (
          <li key={card.id}>
            <GridCard card={card} />
          </li>
        ))}
      </ul>
    </section>
  )
}

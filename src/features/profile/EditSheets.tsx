import { useId, useState, type FormEvent } from 'react'
import fileIcon from '../../assets/icons/icon-file.svg'
import pencilIcon from '../../assets/icons/icon-pencil.svg'
import plusIcon from '../../assets/icons/icon-plus.svg'
import trashIcon from '../../assets/icons/icon-trash.svg'
import { Button } from '../../components/Button'
import { TextAreaField, TextField } from '../../components/Field'
import { Sheet } from '../../components/Sheet'
import { useToast } from '../../components/toastContext'
import { toFrenchMessage } from '../../lib/errors'
import { isContractType, type ContractType } from '../../lib/format'
import { useAuth } from '../auth/useAuth'
import {
  deleteProject,
  saveExperience,
  saveProject,
  setMySkills,
  updateStudent,
  useProfileAction,
  useSpecialties,
  useStudentContact,
  type Experience,
  type Project,
  type StudentProfile,
} from './api'
import s from './EditSheets.module.css'
import { ChoiceGroup, FormError, ImagePicker, MonthField, SheetActions } from './FormParts'
import { checkCv, pickImage, prepareImage, removeOldFile, uploadFile, type PickedImage } from './upload'
import {
  addSkill,
  checkUrl,
  fromMonth,
  LIMITS,
  toMonth,
  validateExperience,
  validateInfo,
  validateLinks,
  validateProject,
  type Errors,
  type ExperienceValues,
  type InfoValues,
  type LinksValues,
  type ProjectValues,
} from './validation'

type SheetProps = { profile: StudentProfile; onClose: () => void }

/** Texte facultatif : vide → null. */
const orNull = (value: string) => value.trim() || null

/** Met le focus sur le premier champ en erreur (par son attribut name). */
function focusFirstError(form: HTMLFormElement, errors: object) {
  const first = Object.keys(errors)[0]
  if (!first) return
  const field = form.querySelector<HTMLElement>(`[name="${first}"]`)
  field?.focus()
  field?.scrollIntoView({ block: 'center', behavior: 'smooth' })
}

// =============================================================================
// Informations principales
// =============================================================================

const YEAR_OPTIONS = [1, 2, 3, 4, 5].map((y) => ({ value: y, label: `Bac +${y}` }))
const CONTRACT_OPTIONS: { value: ContractType; label: string }[] = [
  { value: 'stage', label: 'Stage' },
  { value: 'alternance', label: 'Alternance' },
]
const MONTH_OPTIONS = [1, 2, 3, 4, 5, 6]

export function InfoSheet({ profile, onClose }: SheetProps) {
  const formId = useId()
  const toast = useToast()
  const { refreshMe } = useAuth()
  const specialties = useSpecialties()
  const contact = useStudentContact(profile.id, true)

  const [values, setValues] = useState<Omit<InfoValues, 'phone'>>({
    firstName: profile.firstName,
    lastName: profile.lastName,
    specialtyId: profile.specialty?.id ?? '',
    studyYear: profile.studyYear,
    contracts: profile.contractTypes.filter(isContractType),
    internshipMonths: profile.internshipMonths,
    tagline: profile.tagline ?? '',
    city: profile.city ?? '',
  })
  // null tant que la personne n'a pas touché au téléphone (on garde alors la valeur enregistrée).
  const [phoneDraft, setPhoneDraft] = useState<string | null>(null)
  const phone = phoneDraft ?? contact.data?.phone ?? ''
  const [avatar, setAvatar] = useState<PickedImage | null>(null)
  const [avatarRemoved, setAvatarRemoved] = useState(false)
  const [banner, setBanner] = useState<PickedImage | null>(null)
  const [bannerRemoved, setBannerRemoved] = useState(false)
  const [errors, setErrors] = useState<Errors<InfoValues>>({})
  const [formError, setFormError] = useState<string | null>(null)

  function set<K extends keyof typeof values>(key: K, value: (typeof values)[K]) {
    setValues((v) => ({ ...v, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const save = useProfileAction(async () => {
    let avatarUrl = avatarRemoved ? null : profile.avatarUrl
    let bannerUrl = bannerRemoved ? null : profile.bannerUrl
    if (avatar) avatarUrl = await uploadFile('avatars', profile.id, 'avatar', await prepareImage(avatar.file, 512))
    if (banner) bannerUrl = await uploadFile('avatars', profile.id, 'banner', await prepareImage(banner.file, 1600))

    const stage = values.contracts.includes('stage')
    await updateStudent(profile.id, {
      first_name: values.firstName.trim(),
      last_name: values.lastName.trim(),
      specialty_id: values.specialtyId,
      study_year: values.studyYear,
      contract_types: values.contracts,
      internship_months: stage ? values.internshipMonths : null,
      tagline: orNull(values.tagline),
      city: orNull(values.city),
      avatar_url: avatarUrl,
      banner_url: bannerUrl,
      ...(phoneDraft !== null ? { phone: orNull(phoneDraft) } : {}),
    })
    if (avatarUrl !== profile.avatarUrl) await removeOldFile('avatars', profile.id, profile.avatarUrl)
    if (bannerUrl !== profile.bannerUrl) await removeOldFile('avatars', profile.id, profile.bannerUrl)
    await refreshMe()
  })

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = validateInfo({ ...values, phone })
    setErrors(found)
    setFormError(null)
    if (Object.keys(found).length) {
      focusFirstError(event.currentTarget, found)
      return
    }
    try {
      await save.mutateAsync(undefined)
      toast.show('Profil mis à jour.')
      onClose()
    } catch (error) {
      setFormError(toFrenchMessage(error, 'Enregistrement impossible. Réessayez.'))
    }
  }

  const stage = values.contracts.includes('stage')

  return (
    <Sheet
      open
      onClose={onClose}
      title="Mes informations"
      footer={<SheetActions formId={formId} saving={save.isPending} onCancel={onClose} />}
    >
      <form id={formId} className={s.form} onSubmit={handleSubmit} noValidate>
        <ImagePicker
          label="Photo de profil"
          shape="round"
          current={profile.avatarUrl}
          picked={avatar}
          removed={avatarRemoved}
          onPick={(file) => {
            setAvatar(pickImage(avatar, file))
            setAvatarRemoved(false)
          }}
          onRemove={() => {
            setAvatar(null)
            setAvatarRemoved(true)
          }}
        />
        <ImagePicker
          label="Bannière"
          shape="wide"
          current={profile.bannerUrl}
          picked={banner}
          removed={bannerRemoved}
          onPick={(file) => {
            setBanner(pickImage(banner, file))
            setBannerRemoved(false)
          }}
          onRemove={() => {
            setBanner(null)
            setBannerRemoved(true)
          }}
        />

        <div className={s.row}>
          <TextField
            label="Prénom"
            name="firstName"
            autoComplete="given-name"
            maxLength={LIMITS.name}
            value={values.firstName}
            error={errors.firstName}
            onChange={(e) => set('firstName', e.target.value)}
          />
          <TextField
            label="Nom"
            name="lastName"
            autoComplete="family-name"
            maxLength={LIMITS.name}
            value={values.lastName}
            error={errors.lastName}
            onChange={(e) => set('lastName', e.target.value)}
          />
        </div>

        {specialties.isError ? (
          <FormError>Impossible de charger les spécialités. Fermez et réessayez.</FormError>
        ) : (
          <ChoiceGroup
            legend="Spécialité"
            name="specialtyId"
            column
            options={(specialties.data ?? []).map((sp) => ({ value: sp.id, label: sp.name }))}
            value={values.specialtyId || null}
            onChange={(value) => set('specialtyId', value)}
            error={errors.specialtyId}
          />
        )}

        <ChoiceGroup
          legend="Année d’études"
          name="studyYear"
          options={YEAR_OPTIONS}
          value={values.studyYear}
          onChange={(value) => set('studyYear', value)}
          error={errors.studyYear}
        />

        <ChoiceGroup
          legend="Je recherche"
          name="contracts"
          multiple
          options={CONTRACT_OPTIONS}
          value={values.contracts}
          onChange={(value) => set('contracts', value)}
        />

        {stage && (
          <div className={s.group}>
            <label className={s.legend} htmlFor={`${formId}-months`}>
              Durée du stage
            </label>
            <select
              id={`${formId}-months`}
              className={s.select}
              value={values.internshipMonths ?? ''}
              onChange={(e) => set('internshipMonths', e.target.value ? Number(e.target.value) : null)}
            >
              <option value="">Non précisée</option>
              {MONTH_OPTIONS.map((m) => (
                <option key={m} value={m}>
                  {m} mois
                </option>
              ))}
            </select>
          </div>
        )}

        <TextAreaField
          label="Phrase d’accroche"
          name="tagline"
          rows={3}
          max={LIMITS.tagline}
          maxLength={LIMITS.tagline}
          placeholder="Ex. Graphiste passionnée de typographie."
          hint="Affichée sur votre carte dans « Explorer les profils »."
          value={values.tagline}
          error={errors.tagline}
          onChange={(e) => set('tagline', e.target.value)}
        />

        <TextField
          label="Ville"
          name="city"
          autoComplete="address-level2"
          maxLength={LIMITS.city}
          value={values.city}
          error={errors.city}
          onChange={(e) => set('city', e.target.value)}
        />

        <TextField
          label="Téléphone"
          name="phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          maxLength={LIMITS.phone}
          hint="Visible uniquement par les entreprises connectées."
          disabled={contact.isPending}
          placeholder={contact.isPending ? 'Chargement…' : undefined}
          value={phone}
          error={errors.phone}
          onChange={(e) => {
            setPhoneDraft(e.target.value)
            setErrors((er) => ({ ...er, phone: undefined }))
          }}
        />

        <FormError>{formError}</FormError>
      </form>
    </Sheet>
  )
}

// =============================================================================
// Liens et CV
// =============================================================================

export function LinksSheet({ profile, onClose }: SheetProps) {
  const formId = useId()
  const cvInputId = useId()
  const toast = useToast()
  const [values, setValues] = useState<LinksValues>({
    portfolio: profile.portfolioUrl ?? '',
    linkedin: profile.linkedinUrl ?? '',
    github: profile.githubUrl ?? '',
    website: profile.websiteUrl ?? '',
  })
  const [cvFile, setCvFile] = useState<File | null>(null)
  const [cvRemoved, setCvRemoved] = useState(false)
  const [errors, setErrors] = useState<Errors<LinksValues>>({})
  const [formError, setFormError] = useState<string | null>(null)

  const save = useProfileAction(async () => {
    let cvUrl = cvRemoved ? null : profile.cvUrl
    let cvName = cvRemoved ? null : profile.cvName
    if (cvFile) {
      cvUrl = await uploadFile('cvs', profile.id, 'cv', cvFile)
      cvName = cvFile.name.slice(0, 120)
    }
    await updateStudent(profile.id, {
      portfolio_url: checkUrl(values.portfolio).url,
      linkedin_url: checkUrl(values.linkedin).url,
      github_url: checkUrl(values.github).url,
      website_url: checkUrl(values.website).url,
      cv_url: cvUrl,
      cv_name: cvName,
    })
    if (cvUrl !== profile.cvUrl) await removeOldFile('cvs', profile.id, profile.cvUrl)
  })

  function set(key: keyof LinksValues, value: string) {
    setValues((v) => ({ ...v, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = validateLinks(values)
    setErrors(found)
    setFormError(null)
    if (Object.keys(found).length) {
      focusFirstError(event.currentTarget, found)
      return
    }
    try {
      await save.mutateAsync(undefined)
      toast.show('Liens mis à jour.')
      onClose()
    } catch (error) {
      setFormError(toFrenchMessage(error, 'Enregistrement impossible. Réessayez.'))
    }
  }

  const fields: { key: keyof LinksValues; label: string; placeholder: string }[] = [
    { key: 'portfolio', label: 'Portfolio', placeholder: 'monportfolio.fr' },
    { key: 'linkedin', label: 'LinkedIn', placeholder: 'linkedin.com/in/…' },
    { key: 'github', label: 'GitHub', placeholder: 'github.com/…' },
    { key: 'website', label: 'Site internet', placeholder: 'monsite.fr' },
  ]
  const cvShown = cvFile?.name ?? (cvRemoved ? null : profile.cvName ?? (profile.cvUrl ? 'CV.pdf' : null))

  return (
    <Sheet
      open
      onClose={onClose}
      title="Liens et CV"
      footer={<SheetActions formId={formId} saving={save.isPending} onCancel={onClose} />}
    >
      <form id={formId} className={s.form} onSubmit={handleSubmit} noValidate>
        {fields.map((field) => (
          <TextField
            key={field.key}
            label={field.label}
            name={field.key}
            type="url"
            inputMode="url"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            placeholder={field.placeholder}
            value={values[field.key]}
            error={errors[field.key]}
            onChange={(e) => set(field.key, e.target.value)}
          />
        ))}

        <div className={s.group}>
          <span className={s.legend}>CV (PDF, 5 Mo max.)</span>
          <div className={s.file}>
            {cvShown ? (
              <span className={s.fileTag}>
                <img src={fileIcon} alt="" width={14} height={14} />
                {cvShown}
              </span>
            ) : (
              <span className={s.muted}>Aucun CV</span>
            )}
            <label htmlFor={cvInputId} className={s.pickButton}>
              {cvShown ? 'Remplacer' : 'Ajouter mon CV'}
            </label>
            <input
              id={cvInputId}
              className={s.fileInput}
              type="file"
              accept="application/pdf,.pdf"
              onChange={(e) => {
                const file = e.target.files?.[0]
                e.target.value = ''
                if (!file) return
                try {
                  checkCv(file)
                  setCvFile(file)
                  setCvRemoved(false)
                  setFormError(null)
                } catch (error) {
                  setFormError(toFrenchMessage(error))
                }
              }}
            />
            {cvShown && (
              <button
                type="button"
                className={s.textButton}
                onClick={() => {
                  setCvFile(null)
                  setCvRemoved(true)
                }}
              >
                Retirer
              </button>
            )}
          </div>
        </div>

        <FormError>{formError}</FormError>
      </form>
    </Sheet>
  )
}

// =============================================================================
// Biographie
// =============================================================================

export function BioSheet({ profile, onClose }: SheetProps) {
  const formId = useId()
  const toast = useToast()
  const [bio, setBio] = useState(profile.bio ?? '')
  const [error, setError] = useState<string | null>(null)
  const save = useProfileAction(() => updateStudent(profile.id, { bio: orNull(bio) }))

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (bio.trim().length > LIMITS.bio) {
      setError(`${LIMITS.bio} caractères maximum.`)
      return
    }
    try {
      await save.mutateAsync(undefined)
      toast.show('Biographie mise à jour.')
      onClose()
    } catch (err) {
      setError(toFrenchMessage(err, 'Enregistrement impossible. Réessayez.'))
    }
  }

  return (
    <Sheet
      open
      onClose={onClose}
      title="Biographie"
      footer={<SheetActions formId={formId} saving={save.isPending} onCancel={onClose} />}
    >
      <form id={formId} className={s.form} onSubmit={handleSubmit} noValidate>
        <TextAreaField
          label="Présentez-vous"
          name="bio"
          rows={9}
          max={LIMITS.bio}
          maxLength={LIMITS.bio}
          placeholder="Votre parcours, ce qui vous anime, ce que vous cherchez…"
          value={bio}
          error={error}
          onChange={(e) => {
            setBio(e.target.value)
            setError(null)
          }}
        />
      </form>
    </Sheet>
  )
}

// =============================================================================
// Expérience (ajout ou modification)
// =============================================================================

export function ExperienceSheet({ profile, experience, onClose }: SheetProps & { experience?: Experience }) {
  const formId = useId()
  const toast = useToast()
  const [values, setValues] = useState<ExperienceValues>({
    jobTitle: experience?.jobTitle ?? '',
    company: experience?.company ?? '',
    companyUrl: experience?.companyUrl ?? '',
    location: experience?.location ?? '',
    start: toMonth(experience?.startDate),
    end: toMonth(experience?.endDate),
    description: experience?.description ?? '',
  })
  const [errors, setErrors] = useState<Errors<ExperienceValues>>({})
  const [formError, setFormError] = useState<string | null>(null)

  const save = useProfileAction(() =>
    saveExperience(
      profile.id,
      {
        job_title: values.jobTitle.trim(),
        company: values.company.trim(),
        company_url: checkUrl(values.companyUrl).url,
        location: orNull(values.location),
        start_date: fromMonth(values.start),
        end_date: fromMonth(values.end),
        description: orNull(values.description),
      },
      experience?.id,
    ),
  )

  function set(key: keyof ExperienceValues, value: string) {
    setValues((v) => ({ ...v, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = validateExperience(values)
    setErrors(found)
    setFormError(null)
    if (Object.keys(found).length) {
      focusFirstError(event.currentTarget, found)
      return
    }
    try {
      await save.mutateAsync(undefined)
      toast.show(experience ? 'Expérience modifiée.' : 'Expérience ajoutée.')
      onClose()
    } catch (error) {
      setFormError(toFrenchMessage(error, 'Enregistrement impossible. Réessayez.'))
    }
  }

  return (
    <Sheet
      open
      onClose={onClose}
      title={experience ? 'Modifier l’expérience' : 'Nouvelle expérience'}
      footer={<SheetActions formId={formId} saving={save.isPending} onCancel={onClose} />}
    >
      <form id={formId} className={s.form} onSubmit={handleSubmit} noValidate>
        <TextField
          label="Poste"
          name="jobTitle"
          placeholder="Ex. Graphiste (stage)"
          maxLength={LIMITS.jobTitle}
          value={values.jobTitle}
          error={errors.jobTitle}
          onChange={(e) => set('jobTitle', e.target.value)}
        />
        <TextField
          label="Entreprise"
          name="company"
          autoComplete="organization"
          maxLength={LIMITS.company}
          value={values.company}
          error={errors.company}
          onChange={(e) => set('company', e.target.value)}
        />
        <TextField
          label="Site de l’entreprise (facultatif)"
          name="companyUrl"
          type="url"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          placeholder="entreprise.fr"
          value={values.companyUrl}
          error={errors.companyUrl}
          onChange={(e) => set('companyUrl', e.target.value)}
        />
        <TextField
          label="Lieu (facultatif)"
          name="location"
          maxLength={LIMITS.location}
          value={values.location}
          error={errors.location}
          onChange={(e) => set('location', e.target.value)}
        />
        <MonthField
          label="Début"
          name="start"
          emptyLabel="Mois"
          value={values.start}
          error={errors.start}
          onChange={(value) => set('start', value)}
        />
        <MonthField
          label="Fin"
          name="end"
          emptyLabel="En cours"
          value={values.end}
          error={errors.end}
          onChange={(value) => set('end', value)}
        />
        <TextAreaField
          label="Description (facultatif)"
          name="description"
          rows={4}
          max={LIMITS.description}
          maxLength={LIMITS.description}
          value={values.description}
          error={errors.description}
          onChange={(e) => set('description', e.target.value)}
        />
        <FormError>{formError}</FormError>
      </form>
    </Sheet>
  )
}

// =============================================================================
// Compétences & outils
// =============================================================================

export function SkillsSheet({ profile, onClose }: SheetProps) {
  const formId = useId()
  const toast = useToast()
  const [skills, setSkills] = useState<string[]>(profile.skills)
  const [input, setInput] = useState('')
  const [inputError, setInputError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const save = useProfileAction((names: string[]) => setMySkills(names))

  function add() {
    const result = addSkill(skills, input)
    setSkills(result.list)
    setInputError(result.error ?? null)
    if (!result.error) setInput('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    // Une compétence tapée mais pas encore ajoutée est prise en compte.
    const result = addSkill(skills, input)
    const names = result.error ? skills : result.list
    try {
      await save.mutateAsync(names)
      toast.show('Compétences mises à jour.')
      onClose()
    } catch (error) {
      setFormError(toFrenchMessage(error, 'Enregistrement impossible. Réessayez.'))
    }
  }

  return (
    <Sheet
      open
      onClose={onClose}
      title="Compétences & outils"
      footer={<SheetActions formId={formId} saving={save.isPending} onCancel={onClose} />}
    >
      <form id={formId} className={s.form} onSubmit={handleSubmit} noValidate>
        <div className={s.skillAdd}>
          <TextField
            label="Ajouter une compétence"
            name="skill"
            placeholder="Ex. Figma, Photoshop, SEO…"
            maxLength={LIMITS.skill}
            enterKeyHint="done"
            value={input}
            error={inputError}
            onChange={(e) => {
              setInput(e.target.value)
              setInputError(null)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                add()
              }
            }}
          />
          <Button variant="blue" onClick={add} disabled={!input.trim()}>
            Ajouter
          </Button>
        </div>

        {skills.length ? (
          <ul className={s.tags} aria-label="Vos compétences">
            {skills.map((skill) => (
              <li key={skill} className={s.tag}>
                {skill}
                <button
                  type="button"
                  aria-label={`Retirer ${skill}`}
                  onClick={() => setSkills((list) => list.filter((x) => x !== skill))}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className={s.muted}>Aucune compétence pour l’instant.</p>
        )}
        <p className={s.muted}>
          {skills.length} / {LIMITS.skills}
        </p>
        <FormError>{formError}</FormError>
      </form>
    </Sheet>
  )
}

// =============================================================================
// Projets phare (liste + formulaire dans le même panneau)
// =============================================================================

export function ProjectsSheet({ profile, onClose }: SheetProps) {
  const toast = useToast()
  const [editing, setEditing] = useState<Project | 'new' | null>(profile.projects.length ? null : 'new')
  const remove = useProfileAction(async (project: Project) => {
    await deleteProject(project.id)
    await removeOldFile('gallery', profile.id, project.coverUrl)
  })

  async function handleDelete(project: Project) {
    if (!window.confirm(`Supprimer le projet « ${project.title} » ? Cette action est définitive.`)) return
    try {
      await remove.mutateAsync(project)
      toast.show('Projet supprimé.')
    } catch (error) {
      toast.show(toFrenchMessage(error, 'Suppression impossible. Réessayez.'))
    }
  }

  if (editing) {
    return (
      <ProjectForm
        profile={profile}
        project={editing === 'new' ? undefined : editing}
        onDone={() => (profile.projects.length || editing !== 'new' ? setEditing(null) : onClose())}
        onClose={onClose}
      />
    )
  }

  return (
    <Sheet
      open
      onClose={onClose}
      title="Mes projets"
      footer={
        <Button variant="outline" block onClick={onClose}>
          Fermer
        </Button>
      }
    >
      <div className={s.form}>
        <ul className={s.projectList}>
          {profile.projects.map((project) => (
            <li key={project.id} className={s.projectItem}>
              <span className={s.projectThumb}>{project.coverUrl && <img src={project.coverUrl} alt="" />}</span>
              <span className={s.projectName}>{project.title}</span>
              <button
                type="button"
                className={s.iconButton}
                aria-label={`Modifier ${project.title}`}
                onClick={() => setEditing(project)}
              >
                <img src={pencilIcon} alt="" width={16} height={16} />
              </button>
              <button
                type="button"
                className={`${s.iconButton} ${s.iconDanger}`}
                aria-label={`Supprimer ${project.title}`}
                disabled={remove.isPending}
                onClick={() => handleDelete(project)}
              >
                <img src={trashIcon} alt="" width={16} height={16} />
              </button>
            </li>
          ))}
        </ul>
        <Button variant="blue" block onClick={() => setEditing('new')}>
          <img src={plusIcon} alt="" width={16} height={16} />
          Ajouter un projet
        </Button>
      </div>
    </Sheet>
  )
}

function ProjectForm({
  profile,
  project,
  onDone,
  onClose,
}: SheetProps & { project?: Project; onDone: () => void }) {
  const formId = useId()
  const toast = useToast()
  const [values, setValues] = useState<ProjectValues>({
    title: project?.title ?? '',
    description: project?.description ?? '',
    projectUrl: project?.projectUrl ?? '',
    repoUrl: project?.repoUrl ?? '',
  })
  const [cover, setCover] = useState<PickedImage | null>(null)
  const [coverRemoved, setCoverRemoved] = useState(false)
  const [errors, setErrors] = useState<Errors<ProjectValues>>({})
  const [formError, setFormError] = useState<string | null>(null)

  const save = useProfileAction(async () => {
    const oldCover = project?.coverUrl ?? null
    let coverUrl = coverRemoved ? null : oldCover
    if (cover) coverUrl = await uploadFile('gallery', profile.id, 'projet', await prepareImage(cover.file, 1600))
    const nextPosition = profile.projects.reduce((max, p) => Math.max(max, p.position + 1), 0)
    await saveProject(
      profile.id,
      {
        title: values.title.trim(),
        description: orNull(values.description),
        cover_url: coverUrl,
        project_url: checkUrl(values.projectUrl).url,
        repo_url: checkUrl(values.repoUrl).url,
      },
      project?.id,
      nextPosition,
    )
    if (coverUrl !== oldCover) await removeOldFile('gallery', profile.id, oldCover)
  })

  function set(key: keyof ProjectValues, value: string) {
    setValues((v) => ({ ...v, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = validateProject(values)
    setErrors(found)
    setFormError(null)
    if (Object.keys(found).length) {
      focusFirstError(event.currentTarget, found)
      return
    }
    try {
      await save.mutateAsync(undefined)
      toast.show(project ? 'Projet modifié.' : 'Projet ajouté.')
      onDone()
    } catch (error) {
      setFormError(toFrenchMessage(error, 'Enregistrement impossible. Réessayez.'))
    }
  }

  return (
    <Sheet
      open
      onClose={onClose}
      title={project ? 'Modifier le projet' : 'Nouveau projet'}
      footer={<SheetActions formId={formId} saving={save.isPending} onCancel={onDone} />}
    >
      <form id={formId} className={s.form} onSubmit={handleSubmit} noValidate>
        <ImagePicker
          label="Image du projet"
          shape="tall"
          current={project?.coverUrl ?? null}
          picked={cover}
          removed={coverRemoved}
          onPick={(file) => {
            setCover(pickImage(cover, file))
            setCoverRemoved(false)
          }}
          onRemove={() => {
            setCover(null)
            setCoverRemoved(true)
          }}
        />
        <TextField
          label="Titre"
          name="title"
          maxLength={LIMITS.projectTitle}
          value={values.title}
          error={errors.title}
          onChange={(e) => set('title', e.target.value)}
        />
        <TextAreaField
          label="Description (facultatif)"
          name="description"
          rows={4}
          max={LIMITS.description}
          maxLength={LIMITS.description}
          value={values.description}
          error={errors.description}
          onChange={(e) => set('description', e.target.value)}
        />
        <TextField
          label="Lien du projet (facultatif)"
          name="projectUrl"
          type="url"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          value={values.projectUrl}
          error={errors.projectUrl}
          onChange={(e) => set('projectUrl', e.target.value)}
        />
        <TextField
          label="Lien du code (facultatif)"
          name="repoUrl"
          type="url"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          value={values.repoUrl}
          error={errors.repoUrl}
          onChange={(e) => set('repoUrl', e.target.value)}
        />
        <FormError>{formError}</FormError>
      </form>
    </Sheet>
  )
}

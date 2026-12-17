/**
 * Quiz « Trouver ma pépite » : 4 questions fixes, plus 2 questions bonus
 * ajoutées UNIQUEMENT si l'entreprise clique sur « Ajouter des questions ».
 * Tout ici est pur (sans React ni réseau) pour être testé facilement.
 */

export type QuestionId = 'contrat' | 'specialite' | 'niveau' | 'outils' | 'teletravail' | 'priorite'

export type Option = { value: string; label: string }

export type Question = {
  id: QuestionId
  title: string
  options: Option[]
  /** Importance dans le score (la spécialité compte double). */
  weight: number
}

export const MAIN_QUESTIONS: Question[] = [
  {
    id: 'contrat',
    title: 'Pour quel type de contrat recherchez-vous ?',
    weight: 1,
    options: [
      { value: 'stage-2', label: 'Stage de 2 mois' },
      { value: 'stage-3', label: 'Stage de 3 mois' },
      { value: 'alternance', label: 'Alternance' },
    ],
  },
  {
    id: 'specialite',
    title: 'Dans quel domaine ?',
    weight: 2,
    options: [
      { value: 'crea', label: 'Création & webdesign' },
      { value: 'marketing', label: 'Marketing & communication' },
      { value: 'ia-data', label: 'IA & Data' },
    ],
  },
  {
    id: 'niveau',
    title: 'Quel niveau d’études ?',
    weight: 1,
    options: [
      { value: '1-2', label: 'Bac +1 / +2' },
      { value: '3', label: 'Bac +3' },
      { value: '4-5', label: 'Bac +4 / +5' },
    ],
  },
  {
    id: 'outils',
    title: 'Quel savoir-faire vous intéresse le plus ?',
    weight: 1,
    options: [
      { value: 'adobe', label: 'Suite Adobe' },
      { value: 'figma', label: 'Figma & UX' },
      { value: 'code', label: 'Code web' },
      { value: 'data', label: 'Data & IA' },
      { value: 'social', label: 'Réseaux sociaux & pub' },
    ],
  },
]

export const BONUS_QUESTIONS: Question[] = [
  {
    id: 'teletravail',
    title: 'Le télétravail est-il possible chez vous ?',
    weight: 1,
    options: [
      { value: 'oui', label: 'Oui, en partie' },
      { value: 'non', label: 'Non, sur place' },
    ],
  },
  {
    id: 'priorite',
    title: 'Que voulez-vous voir en priorité ?',
    weight: 1,
    options: [
      { value: 'portfolio', label: 'Un portfolio' },
      { value: 'cv', label: 'Un CV' },
      { value: 'projets', label: 'Des projets' },
    ],
  },
]

export function questionsFor(withBonus: boolean): Question[] {
  return withBonus ? [...MAIN_QUESTIONS, ...BONUS_QUESTIONS] : MAIN_QUESTIONS
}

export type Answers = Partial<Record<QuestionId, string>>

/** Ce qu'il faut savoir d'un étudiant pour le comparer aux réponses. */
export type Candidate = {
  id: string
  specialtySlug: string | null
  studyYear: number | null
  contractTypes: string[]
  internshipMonths: number | null
  skills: string[]
  remoteOk: boolean | null
  hasPortfolio: boolean
  hasCv: boolean
  projectCount: number
}

/** Mots-clés reconnus dans les compétences de l'étudiant. */
const TOOL_KEYWORDS: Record<string, string[]> = {
  adobe: ['adobe', 'photoshop', 'illustrator', 'indesign', 'after effects', 'premiere', 'lightroom'],
  figma: ['figma', 'ux', 'ui', 'prototyp', 'sketch', 'xd', 'maquett'],
  code: ['html', 'css', 'javascript', 'typescript', 'react', 'vue', 'php', 'node', 'wordpress', 'git', 'next'],
  data: ['python', 'sql', 'data', 'ia', 'machine learning', 'power bi', 'excel', 'pandas', 'tableau', 'ml'],
  social: ['réseaux sociaux', 'social', 'seo', 'sea', 'ads', 'meta', 'tiktok', 'instagram', 'canva', 'community', 'marketing'],
}

function hasKeyword(skills: string[], keywords: string[]): boolean {
  return skills.some((skill) => {
    const s = skill.toLowerCase()
    // Les mots courts (« ia », « ux »…) doivent être des mots entiers : « média » ne compte pas pour « ia ».
    const words = s.split(/[^a-zà-ÿ0-9+#.]+/)
    return keywords.some((k) => (k.length <= 3 ? words.includes(k) : s.includes(k)))
  })
}

/** Note de 0 à 1 d'un étudiant pour une réponse donnée. */
export function scoreAnswer(id: QuestionId, answer: string, c: Candidate): number {
  switch (id) {
    case 'contrat': {
      if (answer === 'alternance') return c.contractTypes.includes('alternance') ? 1 : 0
      if (!c.contractTypes.includes('stage')) return 0
      const wanted = answer === 'stage-2' ? 2 : 3
      if (c.internshipMonths === null) return 0.8
      return c.internshipMonths === wanted ? 1 : 0.6
    }
    case 'specialite':
      return c.specialtySlug === answer ? 1 : 0
    case 'niveau': {
      if (!c.studyYear) return 0
      const [min, max] = answer === '1-2' ? [1, 2] : answer === '3' ? [3, 3] : [4, 5]
      if (c.studyYear >= min && c.studyYear <= max) return 1
      const gap = c.studyYear < min ? min - c.studyYear : c.studyYear - max
      return gap === 1 ? 0.5 : 0
    }
    case 'outils':
      return hasKeyword(c.skills, TOOL_KEYWORDS[answer] ?? []) ? 1 : 0
    case 'teletravail':
      // Sur place : tout le monde convient. Télétravail : ceux qui l'acceptent passent devant.
      return answer === 'non' ? 1 : c.remoteOk ? 1 : 0.5
    case 'priorite':
      if (answer === 'portfolio') return c.hasPortfolio ? 1 : 0
      if (answer === 'cv') return c.hasCv ? 1 : 0
      return c.projectCount > 0 ? 1 : 0
  }
}

/** Pourcentage de correspondance (100 si aucune question n'a été répondue). */
export function matchPercent(answers: Answers, questions: Question[], c: Candidate): number {
  let total = 0
  let got = 0
  for (const q of questions) {
    const answer = answers[q.id]
    if (!answer || !q.options.some((o) => o.value === answer)) continue
    total += q.weight
    got += q.weight * scoreAnswer(q.id, answer, c)
  }
  return total === 0 ? 100 : Math.round((got / total) * 100)
}

/** Étudiants triés du plus au moins pertinent (à égalité : ordre d'origine). */
export function rankCandidates<T extends Candidate>(
  answers: Answers,
  questions: Question[],
  candidates: readonly T[],
): { candidate: T; percent: number }[] {
  return candidates
    .map((candidate, index) => ({ candidate, percent: matchPercent(answers, questions, candidate), index }))
    .sort((a, b) => b.percent - a.percent || a.index - b.index)
    .map(({ candidate, percent }) => ({ candidate, percent }))
}

// --- Progression sauvegardée pendant la visite --------------------------------------

/** `step` = numéro de la question affichée ; égal au nombre de questions = résultats. */
export type QuizState = { step: number; answers: Answers; withBonus: boolean }

export const START: QuizState = { step: 0, answers: {}, withBonus: false }

/** Relit un état sauvegardé en ignorant tout ce qui est invalide. */
export function parseState(raw: string | null): QuizState {
  if (!raw) return START
  try {
    const data = JSON.parse(raw) as Partial<QuizState> | null
    if (!data || typeof data !== 'object') return START
    const withBonus = data.withBonus === true
    const questions = questionsFor(withBonus)
    const answers: Answers = {}
    for (const q of questions) {
      const value = data.answers?.[q.id]
      if (typeof value === 'string' && q.options.some((o) => o.value === value)) answers[q.id] = value
    }
    const step =
      typeof data.step === 'number' && Number.isInteger(data.step)
        ? Math.min(Math.max(data.step, 0), questions.length)
        : 0
    return { step, answers, withBonus }
  } catch {
    return START
  }
}

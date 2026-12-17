import { describe, expect, it } from 'vitest'
import {
  MAIN_QUESTIONS,
  matchPercent,
  parseState,
  questionsFor,
  rankCandidates,
  scoreAnswer,
  START,
  type Candidate,
} from './questions'

const base: Candidate = {
  id: 'a',
  specialtySlug: 'crea',
  studyYear: 2,
  contractTypes: ['stage'],
  internshipMonths: 2,
  skills: ['Figma', 'Photoshop'],
  remoteOk: false,
  hasPortfolio: true,
  hasCv: false,
  projectCount: 1,
}

describe('questions', () => {
  it('a exactement 4 questions principales', () => {
    expect(MAIN_QUESTIONS).toHaveLength(4)
    expect(questionsFor(false)).toHaveLength(4)
  })
  it('n’ajoute les questions bonus que sur demande', () => {
    expect(questionsFor(true)).toHaveLength(6)
  })
})

describe('scoreAnswer', () => {
  it('contrat', () => {
    expect(scoreAnswer('contrat', 'stage-2', base)).toBe(1)
    expect(scoreAnswer('contrat', 'stage-3', base)).toBe(0.6)
    expect(scoreAnswer('contrat', 'alternance', base)).toBe(0)
    expect(scoreAnswer('contrat', 'stage-3', { ...base, internshipMonths: null })).toBe(0.8)
  })
  it('niveau avec une année d’écart', () => {
    expect(scoreAnswer('niveau', '1-2', base)).toBe(1)
    expect(scoreAnswer('niveau', '3', base)).toBe(0.5)
    expect(scoreAnswer('niveau', '4-5', base)).toBe(0)
  })
  it('outils par mots-clés, mots courts entiers seulement', () => {
    expect(scoreAnswer('outils', 'adobe', base)).toBe(1)
    expect(scoreAnswer('outils', 'data', { ...base, skills: ['Montage média'] })).toBe(0)
    expect(scoreAnswer('outils', 'data', { ...base, skills: ['IA générative'] })).toBe(1)
  })
})

describe('matchPercent et classement', () => {
  it('vaut 100 sans réponse', () => {
    expect(matchPercent({}, MAIN_QUESTIONS, base)).toBe(100)
  })
  it('la spécialité compte double', () => {
    // contrat OK (1) + spécialité ratée (0 × 2) → 1 / 3
    expect(matchPercent({ contrat: 'stage-2', specialite: 'marketing' }, MAIN_QUESTIONS, base)).toBe(33)
  })
  it('ignore une réponse inconnue', () => {
    expect(matchPercent({ contrat: 'cdi' }, MAIN_QUESTIONS, base)).toBe(100)
  })
  it('trie du meilleur au moins bon', () => {
    const other = { ...base, id: 'b', specialtySlug: 'marketing' }
    const ranked = rankCandidates({ specialite: 'marketing' }, MAIN_QUESTIONS, [base, other])
    expect(ranked.map((r) => [r.candidate.id, r.percent])).toEqual([
      ['b', 100],
      ['a', 0],
    ])
  })
})

describe('parseState', () => {
  it('repart de zéro si illisible', () => {
    expect(parseState('pas du json')).toEqual(START)
    expect(parseState('null')).toEqual(START)
  })
  it('garde seulement les réponses valides et borne l’étape', () => {
    const state = parseState(JSON.stringify({ step: 99, answers: { contrat: 'alternance', niveau: 'x' } }))
    expect(state).toEqual({ step: 4, answers: { contrat: 'alternance' }, withBonus: false })
  })
  it('ignore les réponses bonus si le bonus n’est pas activé', () => {
    const state = parseState(JSON.stringify({ step: 1, answers: { teletravail: 'oui' }, withBonus: false }))
    expect(state.answers).toEqual({})
  })
})

import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { Link } from 'react-router'
import { Button, ButtonLink } from '../components/Button'
import { EmptyState, ErrorState, Loader } from '../components/States'
import { useQuizCandidates } from '../features/quiz/api'
import { parseState, questionsFor, rankCandidates, START, type QuizState } from '../features/quiz/questions'
import { GridCard } from '../features/students/StudentCard'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import s from './QuizPage.module.css'

const STORAGE_KEY = 'pepite:quiz'
const MAX_RESULTS = 12

function loadState(): QuizState {
  try {
    return parseState(sessionStorage.getItem(STORAGE_KEY))
  } catch {
    return START
  }
}

export default function QuizPage() {
  useDocumentTitle('Trouver ma pépite')
  const [state, setState] = useState<QuizState>(loadState)
  const questions = questionsFor(state.withBonus)
  const done = state.step >= questions.length
  const headingRef = useRef<HTMLHeadingElement>(null)
  const firstRender = useRef(true)

  // Garde l'avancement pendant la visite (retour arrière, rechargement).
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Navigation privée : pas grave, le quiz marche quand même.
    }
  }, [state])

  // À chaque nouvelle question, le focus va sur le titre (clavier, lecteur d'écran).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    headingRef.current?.focus()
    window.scrollTo({ top: 0 })
  }, [state.step, done])

  function answer(value: string) {
    const id = questions[state.step].id
    setState((st) => ({ ...st, answers: { ...st.answers, [id]: value }, step: st.step + 1 }))
  }

  const next = () => setState((st) => ({ ...st, step: st.step + 1 }))
  const back = () => setState((st) => ({ ...st, step: Math.max(0, st.step - 1) }))
  const restart = () => setState(START)
  const addQuestions = () => setState((st) => ({ ...st, withBonus: true, step: 4 }))

  if (done) {
    return (
      <Results
        state={state}
        headingRef={headingRef}
        onBack={back}
        onRestart={restart}
        onAddQuestions={state.withBonus ? undefined : addQuestions}
      />
    )
  }

  const question = questions[state.step]
  const current = state.answers[question.id]

  return (
    <div className={s.page}>
      {state.step === 0 ? (
        <Link to="/" className={s.back}>
          Retour
        </Link>
      ) : (
        <button type="button" className={s.back} onClick={back}>
          Retour
        </button>
      )}

      <Progress total={questions.length} step={state.step} />

      <h1 ref={headingRef} tabIndex={-1} className={s.question}>
        <span className={s.srOnly}>{`Question ${state.step + 1} sur ${questions.length} : `}</span>
        {question.title}
      </h1>

      <div className={s.options} role="group" aria-label="Réponses">
        {question.options.map((option) => (
          <button
            key={option.value}
            type="button"
            className={s.option}
            aria-pressed={current === option.value}
            onClick={() => answer(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>

      <button type="button" className={s.next} onClick={next}>
        {state.step === questions.length - 1 ? 'Voir les résultats' : 'Question suivante'}
      </button>
    </div>
  )
}

/** Barre de progression de la maquette : un rond par question, rose jusqu'à la question en cours. */
function Progress({ total, step }: { total: number; step: number }) {
  return (
    <ol className={s.progress} aria-label={`Question ${step + 1} sur ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <li key={i} className={i <= step ? s.dotDone : s.dot} aria-current={i === step ? 'step' : undefined}>
          <span className={s.srOnly}>{`Question ${i + 1}`}</span>
        </li>
      ))}
    </ol>
  )
}

function Results({
  state,
  headingRef,
  onBack,
  onRestart,
  onAddQuestions,
}: {
  state: QuizState
  headingRef: RefObject<HTMLHeadingElement | null>
  onBack: () => void
  onRestart: () => void
  onAddQuestions?: () => void
}) {
  const query = useQuizCandidates()
  const withBonus = state.withBonus
  const answered = questionsFor(withBonus).filter((q) => state.answers[q.id]).length
  const ranked = useMemo(
    () => rankCandidates(state.answers, questionsFor(withBonus), query.data ?? []).slice(0, MAX_RESULTS),
    [state.answers, withBonus, query.data],
  )

  return (
    <div className={s.results}>
      <button type="button" className={s.back} onClick={onBack}>
        Retour
      </button>

      <div className={s.resultsHead}>
        <h1 ref={headingRef} tabIndex={-1} className={s.resultsTitle}>
          Vos pépites
        </h1>
        <p className={s.summary}>
          {answered === 0
            ? 'Vous avez passé toutes les questions : voici les profils les plus récents.'
            : `Classées selon vos ${answered} réponse${answered > 1 ? 's' : ''}.`}
        </p>
        <div className={s.resultsActions}>
          <Button variant="outline" size="sm" onClick={onRestart}>
            Recommencer
          </Button>
          {onAddQuestions && (
            <Button variant="blue" size="sm" onClick={onAddQuestions}>
              + Ajouter des questions
            </Button>
          )}
        </div>
      </div>

      {query.isPending ? (
        <Loader label="Recherche de vos pépites…" />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : ranked.length === 0 ? (
        <EmptyState title="Aucun profil pour l’instant" text="Revenez bientôt : de nouveaux étudiants s’inscrivent." />
      ) : (
        <ul className={s.grid}>
          {ranked.map(({ candidate, percent }) => (
            <li key={candidate.id} className={s.result}>
              <span className={s.badge} aria-label={`Correspond à ${percent} %`}>
                {percent} %
              </span>
              <GridCard card={candidate.card} />
            </li>
          ))}
        </ul>
      )}

      <ButtonLink to="/profils" variant="dark" block className={s.all}>
        Voir tous les profils
      </ButtonLink>
    </div>
  )
}

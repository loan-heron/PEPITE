import step01 from '../assets/icons/step-01.svg'
import step02 from '../assets/icons/step-02.svg'
import step03 from '../assets/icons/step-03.svg'
import whyAgility from '../assets/icons/why-agility.svg'
import whyBudget from '../assets/icons/why-budget-group.svg'
import whyFuture from '../assets/icons/why-future.svg'
import laptop from '../assets/images/hero-laptop.webp'
import { ButtonLink } from '../components/Button'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import s from './HomePage.module.css'

const STEPS = [
  {
    icon: step01,
    width: 39,
    color: s.rose,
    title: 'Jugez sur pièce',
    text: 'Découvrez d’abord les projets concrets des étudiants avant leur CV.',
  },
  {
    icon: step02,
    width: 50,
    color: s.turquoise,
    title: 'Swipez ou filtrez',
    text: 'Parcourez librement nos étudiants ou laissez-vous guider par notre quiz en quelques secondes.',
  },
  {
    icon: step03,
    width: 50,
    color: s.bleu,
    title: 'Rencontrez',
    text: 'Sélectionnez vos coups de cœur et fixez un rendez-vous avec l’école en un clic.',
  },
]

export default function HomePage() {
  useDocumentTitle(null)

  return (
    <>
      <section className={s.hero}>
        <h1 className={s.title}>Trouvez votre nouvelle pépite !</h1>
        <p className={s.lead}>
          Des étudiants opérationnels en Créa, Dev et Marketing, prêts à rejoindre votre équipe.
        </p>
        <div className={s.ctas}>
          <ButtonLink to="/quiz" variant="primary">
            Trouver ma pépite
          </ButtonLink>
          <ButtonLink to="/profils" variant="dark">
            Explorer les profils
          </ButtonLink>
        </div>
      </section>

      <img
        className={s.laptop}
        src={laptop}
        alt="Ordinateur portable affichant un projet d’étudiant"
        width={1200}
        height={800}
        fetchPriority="high"
      />

      <section className={s.section} aria-labelledby="etapes">
        <h2 id="etapes" className={s.h2}>
          Recrutez en 3 étapes
        </h2>
        <ol className={s.steps}>
          {STEPS.map((step, index) => (
            <li key={step.title} className={s.step}>
              <div className={`${s.square} ${step.color}`}>
                <img src={step.icon} alt={`Étape ${index + 1}`} width={step.width} height={34} />
              </div>
              <div>
                <h3 className={s.stepTitle}>{step.title}</h3>
                <p className={s.stepText}>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={`${s.section} ${s.why}`} aria-labelledby="pourquoi">
        <h2 id="pourquoi" className={`${s.h2} ${s.center}`}>
          Pourquoi La Manu ?
        </h2>
        <ul className={s.whyList}>
          <li className={s.whyItem}>
            <img src={whyAgility} alt="" width={71} height={71} />
            <div>
              <h3 className={s.whyTitle}>Agilité immédiate</h3>
              <p className={s.whyText}>
                Débloquez vos chantiers web, design ou réseaux sociaux grâce à des profils formés aux
                derniers outils.
              </p>
            </div>
          </li>
          <li className={s.whyItem}>
            <span className={s.whyIconCircle}>
              <img src={whyBudget} alt="" width={35} height={36} />
            </span>
            <div>
              <h3 className={s.whyTitle}>Budget maîtrisé</h3>
              <p className={s.whyText}>
                Gratification légale accessible en stage, aides OPCO en alternance et zéro frais de
                cabinet.
              </p>
            </div>
          </li>
          <li className={s.whyItem}>
            <img src={whyFuture} alt="" width={71} height={71} />
            <div>
              <h3 className={s.whyTitle}>Futurs collaborateurs</h3>
              <p className={s.whyText}>
                Formez vos talents de demain à votre culture d’entreprise et valorisez vos managers.
              </p>
            </div>
          </li>
        </ul>
      </section>

      <section className={s.final}>
        <h2 className={s.h2}>Prêt à rencontrer vos futurs talents ?</h2>
        <ButtonLink to="/quiz" variant="primary">
          Trouver ma pépite
        </ButtonLink>
      </section>

      <footer className={s.footer}>© 2026 PÉPITE · Adopte un étudiant · La Manu</footer>
    </>
  )
}

import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDown, ArrowRight, Scissors, Wallet, Ruler, Images, BookOpen } from 'lucide-react'
import { LOGIN_URL } from '../config/links'
import { appScreen } from '../config/assets'
import Hero from './Hero'

const CinematicScene = lazy(() => import('./CinematicScene'))
gsap.registerPlugin(ScrollTrigger)

const ACTS = [
  {
    id: 'act-measures',
    number: '02',
    label: 'Les mensurations',
    title: 'Retrouvez les mesures de vos clients sans fouiller dans vos carnets.',
    text: 'Un espace pour conserver les mensurations et les retrouver au moment de préparer une nouvelle confection.',
    image: appScreen('media_1793970831262_9d168d2e.jpg'),
    imageAlt: "Capture réelle de l'écran d'accueil et du tableau de bord Baarasobè",
    icon: Ruler,
    note: 'UNE MÉMOIRE POUR VOTRE ATELIER',
    side: 'left',
  },
  {
    id: 'act-commandes',
    number: '03',
    label: 'Les commandes',
    title: 'Gardez le contrôle de vos confections et de vos délais.',
    text: 'Suivez les commandes selon leur avancement : à traiter, en atelier ou prêtes à être remises.',
    image: appScreen('orders_large.jpg'),
    imageAlt: "Capture réelle de la liste des commandes et de leurs statuts dans Baarasobè",
    icon: Scissors,
    note: 'DU PREMIER POINT À LA LIVRAISON',
    side: 'right',
  },
  {
    id: 'act-carnet',
    number: '04',
    label: 'Le carnet devient votre espace numérique',
    title: 'Du carnet papier à une mémoire d’atelier toujours accessible.',
    text: 'Les informations que vous notiez à la main prennent place dans Baarasobè : les mesures, les commandes et les références restent réunies.',
    image: appScreen('dashboard_pro.jpg'),
    imageAlt: 'Capture réelle du tableau de bord Baarasobè',
    icon: BookOpen,
    note: 'DU PAPIER À L’APPLICATION',
    side: 'left',
  },
  {
    id: 'act-paiements',
    number: '05',
    label: 'Les paiements',
    title: 'Sachez ce qui a été payé et ce qu’il reste à encaisser.',
    text: 'Consultez les montants d’une commande, l’acompte enregistré et le solde restant dans le suivi de caisse.',
    image: appScreen('media_1793970831290_9f656173.jpg'),
    imageAlt: 'Capture réelle de l’écran Caisse et Finances de Baarasobè',
    icon: Wallet,
    note: 'ACOMPTE · ENCAISSÉ · RESTE À PAYER',
    side: 'left',
  },
  {
    id: 'act-client',
    number: '06',
    label: 'Le client & les modèles',
    title: 'Gardez vos inspirations et facilitez la communication avec vos clients.',
    text: 'Retrouvez vos références de modèles et préparez un message WhatsApp à partager quand vous en avez besoin.',
    image: appScreen('media_1793970831264_2b822be6.jpg'),
    imageAlt: 'Capture réelle de la formule Pro dans Baarasobè',
    icon: Images,
    note: 'VOS RÉFÉRENCES ET VOS ÉCHANGES',
    side: 'right',
  },
]

export default function ThreadJourney({ onOpenDownload }) {
  const journeyRef = useRef(null)
  const [sceneReady, setSceneReady] = useState(false)

  useEffect(() => {
    const showScene = () => setSceneReady(true)
    if ('requestIdleCallback' in window) {
      const idleId = window.requestIdleCallback(showScene, { timeout: 1400 })
      return () => window.cancelIdleCallback(idleId)
    }
    const timeoutId = window.setTimeout(showScene, 700)
    return () => window.clearTimeout(timeoutId)
  }, [])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const context = gsap.context(() => {
      gsap.utils.toArray('.journey-act__inner').forEach((act) => {
        gsap.fromTo(act, { y: 34, opacity: 0.58 }, {
          y: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: act,
            start: 'top 82%',
            end: 'top 38%',
            scrub: 0.7,
          },
        })
      })
      gsap.fromTo('.journey-finale__content', { y: 28, opacity: 0.65 }, {
        y: 0,
        opacity: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '.journey-finale',
          start: 'top 82%',
          end: 'top 36%',
          scrub: 0.7,
        },
      })
    }, journeyRef)
    return () => context.revert()
  }, [])

  return (
    <div ref={journeyRef} id="thread-journey" className="thread-journey">
      <div className="journey-scene" aria-hidden="true">
        {sceneReady && (
          <Suspense fallback={null}>
            <CinematicScene journeyRef={journeyRef} />
          </Suspense>
        )}
      </div>

      <Hero onOpenDownload={onOpenDownload} />

      {ACTS.map((act) => {
        const Icon = act.icon
        return (
          <section
            key={act.id}
            id={act.id}
            className={`journey-act journey-act--${act.side}`}
            aria-labelledby={`${act.id}-title`}
          >
            <div className="journey-act__inner">
              <div className="journey-act__copy">
                <p className="journey-kicker">
                  <span>{act.number}</span>
                  <span>{act.label}</span>
                </p>
                <h2 id={`${act.id}-title`}>{act.title}</h2>
                <p className="journey-act__text">{act.text}</p>
                <div className="journey-act__note">
                  <Icon size={15} strokeWidth={1.7} />
                  <span>{act.note}</span>
                </div>
              </div>

              <figure className="journey-screen">
                <div className="journey-screen__frame">
                  <img
                    src={act.image}
                    alt={act.imageAlt}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <figcaption>Capture de démonstration · Données affichées à titre illustratif</figcaption>
              </figure>
            </div>
          </section>
        )
      })}

      <section className="journey-finale" aria-labelledby="journey-finale-title">
        <div className="journey-finale__content">
          <p className="journey-kicker"><span>06</span><span>Le fil continue</span></p>
          <p className="journey-finale__wordmark">Baarasobè</p>
          <h2 id="journey-finale-title">Votre atelier mérite une meilleure organisation.</h2>
          <a className="button button--copper" href={LOGIN_URL}>
            Commencer gratuitement <ArrowRight size={17} />
          </a>
          <a className="journey-finale__top" href="#hero">
            Revenir au début <ArrowDown size={14} className="rotate-180" />
          </a>
        </div>
      </section>
    </div>
  )
}

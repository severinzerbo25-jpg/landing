import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDown, ArrowRight, Ruler, ClipboardList, Wallet, MessageCircle, BookOpen, Scissors } from 'lucide-react'
import { LOGIN_URL } from '../config/links'
import { appScreen } from '../config/assets'
import StitchScene from './StitchScene'
import './film-journey.css'

gsap.registerPlugin(ScrollTrigger)

const chapters = [
  {
    id: 'act-measures', number: '01', eyebrow: 'LA MÉMOIRE DE L’ATELIER',
    title: 'Une mesure oubliée peut coûter une commande.',
    copy: 'Retrouvez les mensurations de chaque client sans chercher dans plusieurs cahiers ou feuilles volantes.',
    image: 'https://images.pexels.com/photos/6461072/pexels-photo-6461072.jpeg?auto=compress&cs=tinysrgb&w=2200',
    alt: 'Un tailleur prend les mesures d’un vêtement dans son atelier.',
    icon: Ruler,
  },
  {
    id: 'act-orders', number: '02', eyebrow: 'LE RYTHME DES COMMANDES',
    title: 'Du premier essayage jusqu’au jour de la remise.',
    copy: 'Visualisez les commandes à traiter, celles en cours et celles qui sont prêtes. Les échéances restent visibles.',
    image: 'https://images.pexels.com/photos/13206031/pexels-photo-13206031.jpeg?auto=compress&cs=tinysrgb&w=2200',
    alt: 'Gros plan sur les mains d’un artisan qui coud un tissu à la machine.',
    icon: ClipboardList,
  },
  {
    id: 'act-payments', number: '03', eyebrow: 'LES COMPTES DE L’ATELIER',
    title: 'Les acomptes et les soldes, au même endroit.',
    copy: 'Consultez ce qui a été encaissé et ce qu’il reste à recevoir pour chaque commande.',
    image: 'https://images.pexels.com/photos/11597971/pexels-photo-11597971.jpeg?auto=compress&cs=tinysrgb&w=2200',
    alt: 'Deux tailleurs travaillent ensemble dans un atelier de couture.',
    icon: Wallet,
  },
  {
    id: 'act-memory', number: '04', eyebrow: 'TOUT CE QUI FAIT VOTRE SAVOIR-FAIRE',
    title: 'Vos modèles, vos clients, vos échanges.',
    copy: 'Gardez les références de vos créations et retrouvez les informations utiles pour échanger avec vos clients.',
    image: 'https://images.pexels.com/photos/40731053/pexels-photo-40731053.jpeg?auto=compress&cs=tinysrgb&w=2200',
    alt: 'Des artisans manipulent des tissus colorés dans un atelier.',
    icon: BookOpen,
  },
]

function StoryChapter({ chapter, index }) {
  const Icon = chapter.icon
  return (
    <article className="film-story__chapter" data-chapter={index}>
      <div className="film-story__photo">
        <img src={chapter.image} alt={chapter.alt} loading="lazy" decoding="async" />
        <div className="film-story__photo-shade" />
      </div>
      <div className="film-story__copy">
        <p className="film-story__eyebrow"><span>{chapter.number}</span>{chapter.eyebrow}</p>
        <h2>{chapter.title}</h2>
        <p className="film-story__description">{chapter.copy}</p>
        <div className="film-story__signature"><Icon size={16} strokeWidth={1.7}/><span>BAARASOBÈ · L’ATELIER MIEUX ORGANISÉ</span></div>
      </div>
    </article>
  )
}

export default function FilmJourney({ onOpenDownload }) {
  const root = useRef(null)
  const story = useRef(null)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return undefined
    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray('.film-story__chapter')
      if (window.matchMedia('(min-width: 761px)').matches) {
        const photos = panels.map((panel) => panel.querySelector('.film-story__photo img'))
        gsap.set(panels.slice(1), { autoAlpha: 0 })
        gsap.set(photos, { scale: 1.055, filter: 'blur(7px)' })
        gsap.set(photos[0], { scale: 1.015, filter: 'blur(0px)' })
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: story.current,
            start: 'top top',
            end: () => '+=' + window.innerHeight * (panels.length - 1),
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        })
        panels.forEach((panel, index) => {
          if (index === 0) {
            timeline.fromTo(panel.querySelector('.film-story__copy'), { y: 36, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7 }, 0)
          } else {
            timeline.to(panels[index - 1], { autoAlpha: 0, duration: 0.62 }, '+=0.08')
            timeline.to(photos[index - 1], { scale: 1.035, filter: 'blur(7px)', duration: 0.62 }, '<')
            timeline.fromTo(panel, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.68 }, '<')
            timeline.fromTo(photos[index], { scale: 1.06, filter: 'blur(8px)' }, { scale: 1.015, filter: 'blur(0px)', duration: 0.82, ease: 'power2.out' }, '<')
            timeline.fromTo(panel.querySelector('.film-story__copy'), { y: 42, autoAlpha: 0.7 }, { y: 0, autoAlpha: 1, duration: 0.65 }, '<')
          }
        })
      } else {
        panels.forEach((panel) => {
          gsap.fromTo(panel.querySelector('.film-story__copy'), { y: 28, autoAlpha: 0.5 }, {
            y: 0, autoAlpha: 1, duration: 0.8, ease: 'power2.out',
            scrollTrigger: { trigger: panel, start: 'top 78%', end: 'top 30%', scrub: 0.5 },
          })
        })
      }
      gsap.fromTo('.film-feature', { y: 26, autoAlpha: 0 }, {
        y: 0, autoAlpha: 1, stagger: 0.12, duration: 0.7,
        scrollTrigger: { trigger: '.film-features', start: 'top 72%' },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <main ref={root} className="film-journey">
      <section className="film-hero" id="hero">
        <img className="film-hero__image" src="https://images.pexels.com/photos/11645428/pexels-photo-11645428.jpeg?auto=compress&cs=tinysrgb&w=2400" alt="Un tailleur africain travaille à sa machine dans son atelier." fetchPriority="high" />
        <div className="film-hero__veil" />
        <div className="film-hero__content">
          <p className="film-hero__overline"><Scissors size={15}/> UN OUTIL PENSÉ POUR LES ATELIERS DE COUTURE</p>
          <p className="film-hero__brand">Baarasobè</p>
          <h1>Votre atelier.<br/><em>Votre savoir-faire.</em><br/>Mieux organisé.</h1>
          <p className="film-hero__lead">Mensurations, commandes, paiements et modèles : retrouvez l’essentiel de votre activité dans une seule application.</p>
          <div className="film-hero__actions">
            <a href={LOGIN_URL} className="film-button film-button--primary">Créer mon atelier <ArrowRight size={17}/></a>
            <button type="button" onClick={onOpenDownload} className="film-button film-button--outline">Télécharger l’APK</button>
          </div>
        </div>
        <a href="#story" className="film-hero__scroll"><span>DÉCOUVRIR L’HISTOIRE</span><ArrowDown size={15}/></a>
      </section>

      <section className="film-intro" id="story">
        <p className="film-section-index">LE QUOTIDIEN D’UN ATELIER</p>
        <h2>Votre talent mérite mieux que des informations éparpillées.</h2>
        <p>Un carnet, des feuilles, des photos dans le téléphone… Baarasobè rassemble ces repères pour vous aider à suivre votre travail.</p>
      </section>

      <section className="film-story" ref={story} aria-label="Parcours dans les fonctionnalités de Baarasobè">
        {chapters.map((chapter, index) => <StoryChapter key={chapter.id} chapter={chapter} index={index}/>)}
      </section>

      <section className="film-machine" aria-label="La machine à coudre en trois dimensions">
        <div className="film-machine__copy">
          <p className="film-section-index">AU CŒUR DU GESTE</p>
          <h2>La précision du geste, jusque dans les détails.</h2>
          <p>Une machine de couture prend forme en trois dimensions. Faites défiler la page pour en découvrir les volumes sous un autre angle.</p>
          <span className="film-machine__note">MODÈLE 3D · SCÈNE ANIMÉE AU SCROLL</span>
        </div>
        <StitchScene />
      </section>

      <section className="film-product" id="features">
        <div className="film-product__copy">
          <p className="film-section-index">VOTRE ATELIER EN UN COUP D’ŒIL</p>
          <h2>Les informations utiles, réunies au même endroit.</h2>
          <p>Une interface conçue pour aller à l’essentiel, depuis votre téléphone ou votre ordinateur.</p>
          <ul>
            <li><Ruler size={17}/> Fiches clients et mensurations</li>
            <li><ClipboardList size={17}/> Commandes et dates de livraison</li>
            <li><Wallet size={17}/> Paiements et soldes restants</li>
            <li><MessageCircle size={17}/> Contact client via WhatsApp</li>
          </ul>
          <a href={LOGIN_URL} className="film-button film-button--dark">Découvrir Baarasobè <ArrowRight size={17}/></a>
        </div>
        <div className="film-product__screens">
          <figure className="film-screen film-screen--main"><img src={appScreen('media_1793970831262_9d168d2e.jpg')} alt="Aperçu du tableau de bord Baarasobè" loading="lazy"/></figure>
          <figure className="film-screen film-screen--secondary"><img src={appScreen('orders_large.jpg')} alt="Aperçu du suivi des commandes Baarasobè" loading="lazy"/></figure>
          <span className="film-product__stamp">PENSÉ POUR<br/>VOTRE ATELIER</span>
        </div>
      </section>

      <section className="film-pricing" id="pricing">
        <p className="film-section-index">UNE FORMULE POUR COMMENCER</p>
        <h2>Commencez avec la version gratuite limitée.</h2>
        <p>Et lorsque votre atelier en a besoin, passez à une formule supérieure à partir de <strong>1 900 FCFA</strong>.</p>
        <a href={LOGIN_URL} className="film-button film-button--primary">Créer mon atelier gratuitement <ArrowRight size={17}/></a>
      </section>

      <section className="film-finale" id="philosophy">
        <p className="film-section-index">LE FIL CONTINUE</p>
        <h2>Concentrez-vous sur la couture. Baarasobè vous aide à garder le fil.</h2>
        <a href={LOGIN_URL} className="film-button film-button--primary">Commencer maintenant <ArrowRight size={17}/></a>
        <button type="button" onClick={onOpenDownload} className="film-finale__download">Télécharger l’application</button>
      </section>
    </main>
  )
}

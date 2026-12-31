import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDown, ArrowRight, Ruler, ClipboardList, Wallet, MessageCircle, BookOpen, Scissors } from 'lucide-react'
import { LOGIN_URL } from '../config/links'
import { appScreen } from '../config/assets'
import ThreadScene from './ThreadScene'
import './film-journey.css'
import './cinematic-media.css'

gsap.registerPlugin(ScrollTrigger)

const media = {
  hero: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Tailor_24.webm',
  chapters: [
    {
      id: 'act-craft',
      number: '01',
      eyebrow: 'LE SAVOIR-FAIRE AFRICAIN',
      title: 'Chaque création commence par un geste juste.',
      copy: 'Dans les ateliers de couture d’Accra, le tissu prend forme entre les mains de celles et ceux qui maîtrisent leur métier.',
      src: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Tailor_19.webm',
      alt: 'Un tailleur ghanéen découpe du tissu dans son atelier à Accra Newtown.',
      credit: 'Tailor 19 · daSupremo',
      icon: Scissors,
    },
    {
      id: 'act-memory',
      number: '02',
      eyebrow: 'LA MÉMOIRE DE L’ATELIER',
      title: 'Le talent ne devrait pas dépendre d’un carnet égaré.',
      copy: 'Mesures, modèles, commandes, acomptes : quand les informations sont dispersées, le suivi devient plus difficile.',
      src: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Tailor_17.webm',
      alt: 'Un tailleur ghanéen mesure du tissu dans son atelier à Accra Newtown.',
      credit: 'Tailor 17 · daSupremo',
      icon: BookOpen,
    },
    {
      id: 'act-solution',
      number: '03',
      eyebrow: 'LE FIL RESTE ENTRE VOS MAINS',
      title: 'Votre savoir-faire mérite une organisation à sa hauteur.',
      copy: 'Baarasobè rassemble les mensurations, les commandes, les paiements et les références de vos créations dans un seul espace.',
      src: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Tailor_6.webm',
      alt: 'Un tailleur ghanéen coud un vêtement dans son atelier à Accra Newtown.',
      credit: 'Tailor 6 · daSupremo',
      icon: Ruler,
    },
  ],
}

function StoryChapter({ chapter, index }) {
  const Icon = chapter.icon
  return (
    <article className="film-story__chapter" data-chapter={index}>
      <div className="film-story__photo">
        <video
          data-film-video
          data-video-index={index + 1}
          src={chapter.src}
          muted
          loop
          playsInline
          preload="none"
          aria-label={chapter.alt}
        />
        <div className="film-story__photo-shade" />
      </div>
      {index === 1 && (
        <div className="film-paper-note" aria-hidden="true">
          <span>FICHE CLIENT</span>
          <strong>Mensurations</strong>
          <i>Poitrine · Taille · Longueur</i>
          <i>Commande · Acompte · Livraison</i>
          <small>Ne perdez plus le fil.</small>
        </div>
      )}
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
    const scope = root.current
    if (!scope) return undefined

    const videos = Array.from(scope.querySelectorAll('[data-film-video]'))
    const activateVideo = (index) => {
      videos.forEach((video, videoIndex) => {
        if (videoIndex === index) {
          const playPromise = video.play()
          playPromise?.catch?.(() => {})
        } else {
          video.pause()
        }
      })
    }
    activateVideo(0)

    if (reduced) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = Number(entry.target.dataset.videoIndex)
            if (Number.isFinite(index)) activateVideo(index)
          }
        })
      }, { threshold: 0.55 })
      videos.slice(1).forEach((video) => observer.observe(video.closest('.film-story__chapter')))
      return () => observer.disconnect()
    }

    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray('.film-story__chapter')
      if (window.matchMedia('(min-width: 761px)').matches) {
        const photos = panels.map((panel) => panel.querySelector('.film-story__photo video'))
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
            onUpdate: (self) => {
              const chapterIndex = Math.min(panels.length - 1, Math.floor(self.progress() * panels.length))
              activateVideo(chapterIndex + 1)
            },
            onLeaveBack: () => activateVideo(0),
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
        panels.forEach((panel, index) => {
          gsap.fromTo(panel.querySelector('.film-story__copy'), { y: 28, autoAlpha: 0.5 }, {
            y: 0, autoAlpha: 1, duration: 0.8, ease: 'power2.out',
            scrollTrigger: { trigger: panel, start: 'top 78%', end: 'top 30%', scrub: 0.5 },
          })
          ScrollTrigger.create({
            trigger: panel,
            start: 'top 58%',
            end: 'bottom 42%',
            onEnter: () => activateVideo(index + 1),
            onEnterBack: () => activateVideo(index + 1),
            onLeaveBack: () => activateVideo(index === 0 ? 0 : index),
          })
        })
      }
      gsap.fromTo('.film-feature', { y: 26, autoAlpha: 0 }, {
        y: 0, autoAlpha: 1, stagger: 0.12, duration: 0.7,
        scrollTrigger: { trigger: '.film-features', start: 'top 72%' },
      })
    }, root)
    return () => {
      ctx.revert()
      videos.forEach((video) => video.pause())
    }
  }, [])

  return (
    <main ref={root} className="film-journey">
      <section className="film-hero" id="hero">
        <video
          className="film-hero__image"
          data-film-video
          data-video-index="0"
          src={media.hero}
          muted
          loop
          autoPlay
          playsInline
          preload="auto"
          aria-label="Un tailleur ghanéen travaille dans un atelier de couture à Accra."
        />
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

      <section className="film-story" ref={story} aria-label="Le métier de tailleur au Ghana et la solution Baarasobè">
        {media.chapters.map((chapter, index) => <StoryChapter key={chapter.id} chapter={chapter} index={index}/>)}
      </section>

      <section className="film-fabric" aria-label="Une scène 3D de tissu et de fil">
        <div className="film-fabric__copy">
          <p className="film-section-index">LE FIL DE VOTRE ACTIVITÉ</p>
          <h2>Un atelier en mouvement. Une organisation qui suit le rythme.</h2>
          <p>Le tissu, le fil et les gestes du métier inspirent une scène 3D vivante — sans remplacer la réalité des artisans.</p>
        </div>
        <ThreadScene />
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
        <p className="film-credits">Images vidéo : daSupremo, Ghana, 2024 · Licence CC BY-SA 4.0 · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">Conditions de réutilisation</a></p>
      </section>
    </main>
  )
}

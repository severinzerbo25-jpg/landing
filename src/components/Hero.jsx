import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ArrowDown, Download, Play, Scissors } from 'lucide-react'
import { LOGIN_URL } from '../config/links'

export default function Hero({ onOpenDownload }) {
  const heroRef = useRef(null)
  const contentRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const context = gsap.context(() => {
      gsap.from(contentRef.current.children, {
        y: 24,
        opacity: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: 'power3.out',
        delay: 0.25,
      })
    }, heroRef)
    return () => context.revert()
  }, [])

  return (
    <section ref={heroRef} id="hero" className="cinematic-hero">
      <div className="cinematic-hero__shade" aria-hidden="true" />
      <div ref={contentRef} className="cinematic-hero__content">
        <p className="cinematic-eyebrow">
          <Scissors size={14} strokeWidth={1.7} />
          <span>Le fil conducteur de votre atelier</span>
        </p>
        <h1>
          <span>Chaque mesure compte.</span>
          <em>Chaque commande aussi.</em>
        </h1>
        <p className="cinematic-hero__intro">
          Baarasobè rassemble les mensurations, les commandes, les paiements et les modèles de vos
          clients dans une seule application pensée pour les ateliers de couture.
        </p>
        <div className="cinematic-hero__actions">
          <a className="button button--copper" href={LOGIN_URL}>
            Créer mon atelier gratuitement
          </a>
          <a className="button button--outline" href="#act-measures">
            <Play size={15} fill="currentColor" />
            Voir la démonstration
          </a>
        </div>
        <button className="cinematic-hero__download" onClick={onOpenDownload}>
          <Download size={15} /> Télécharger l’APK
        </button>
      </div>
      <a className="cinematic-hero__scroll" href="#act-measures" aria-label="Défiler vers la démonstration">
        <span>LE FIL CONDUCTEUR</span>
        <ArrowDown size={15} />
      </a>
      <p className="cinematic-hero__edition">UN OUTIL POUR LES ATELIERS DE COUTURE</p>
    </section>
  )
}


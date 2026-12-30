import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDown, ArrowRight, Check, Clock3, CreditCard, Ruler, Scissors, ShieldCheck, Smartphone, Sparkles, Wallet } from 'lucide-react'
import { LOGIN_URL } from '../config/links'
import { appScreen } from '../config/assets'

gsap.registerPlugin(ScrollTrigger)

const CHAPTERS = [
  {
    id: 'act-measures',
    index: '01',
    eyebrow: 'La mémoire de votre atelier',
    title: 'Les mesures restent. Même quand le carnet disparaît.',
    copy: 'Retrouvez les mensurations de chaque client sans chercher dans plusieurs cahiers ou feuilles volantes.',
    image: '/tailor-table-craft.jpg',
    imageAlt: 'Table de travail d’un atelier de couture avec outils et tissus',
    marker: 'CLIENTS · MENSURATIONS',
    icon: Ruler,
    tone: 'light',
  },
  {
    id: 'act-commandes',
    index: '02',
    eyebrow: 'Le rythme des confections',
    title: 'Chaque commande avance. Rien ne se perd en route.',
    copy: 'Visualisez ce qui est à traiter, ce qui est en atelier et ce qui est prêt à être remis au client.',
    image: '/sewing-machine-bg.jpg',
    imageAlt: 'Machine à coudre dans un atelier de confection',
    marker: 'COMMANDES · DÉLAIS',
    icon: Scissors,
    tone: 'dark',
  },
  {
    id: 'act-paiements',
    index: '03',
    eyebrow: 'La clarté sur les paiements',
    title: 'Vous savez ce qui est encaissé. Et ce qui reste.',
    copy: 'Gardez une trace des acomptes, des paiements et des soldes à percevoir pour chaque commande.',
    image: '/tailor-tools.jpg',
    imageAlt: 'Outils de couture disposés sur une table de travail',
    marker: 'CAISSE · RESTES À PAYER',
    icon: Wallet,
    tone: 'light',
  },
]

function Chapter({ chapter }) {
  const Icon = chapter.icon
  return (
    <section id={chapter.id} className={`film-chapter film-chapter--${chapter.tone}`}>
      <div className="film-chapter__image" style={{ backgroundImage: `url("${chapter.image}")` }} role="img" aria-label={chapter.imageAlt} />
      <div className="film-chapter__veil" />
      <div className="film-chapter__content">
        <p className="film-index"><span>{chapter.index}</span><i /> {chapter.eyebrow}</p>
        <h2>{chapter.title}</h2>
        <p className="film-copy">{chapter.copy}</p>
        <div className="film-marker"><Icon size={16} strokeWidth={1.6} /> {chapter.marker}</div>
      </div>
      <div className="film-chapter__caption">BAARASOBÈ — L’ATELIER, ENFIN BIEN ORGANISÉ</div>
    </section>
  )
}

export default function CinematicLanding({ onOpenDownload }) {
  const root = useRef(null)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return undefined
    const ctx = gsap.context(() => {
      gsap.fromTo('.film-hero__copy > *', { y: 32, opacity: 0 }, {
        y: 0, opacity: 1, duration: 1, stagger: 0.13, ease: 'power3.out', delay: 0.2,
      })
      gsap.utils.toArray('.film-chapter').forEach((section) => {
        const image = section.querySelector('.film-chapter__image')
        const content = section.querySelector('.film-chapter__content')
        gsap.fromTo(image, { scale: 1.12 }, {
          scale: 1, ease: 'none',
          scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 1 },
        })
        gsap.fromTo(content, { y: 54, opacity: 0.3 }, {
          y: 0, opacity: 1, ease: 'none',
          scrollTrigger: { trigger: section, start: 'top 78%', end: 'top 25%', scrub: 0.8 },
        })
      })
      gsap.fromTo('.film-product__visual', { y: 70, opacity: 0, rotate: 2 }, {
        y: 0, opacity: 1, rotate: 0, duration: 1.1, ease: 'power3.out',
        scrollTrigger: { trigger: '.film-product', start: 'top 72%' },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <main ref={root} className="baar-film">
      <section id="hero" className="film-hero">
        <div className="film-hero__photo" />
        <div className="film-hero__shade" />
        <div className="film-hero__copy">
          <p className="film-overline"><span className="film-dot" /> LE QUOTIDIEN DES ATELIERS, AUTREMENT</p>
          <p className="film-brand">Baarasobè</p>
          <h1>Votre talent<br />mérite <em>de l’ordre.</em></h1>
          <p className="film-lead">Les clients. Les mesures. Les commandes. Les paiements. Un seul espace pour garder votre atelier sous contrôle.</p>
          <div className="film-actions">
            <a className="film-button film-button--solid" href={LOGIN_URL}>Découvrir Baarasobè <ArrowRight size={17} /></a>
            <button className="film-button film-button--ghost" onClick={onOpenDownload}><Smartphone size={17} /> Télécharger l’application</button>
          </div>
        </div>
        <div className="film-hero__foot"><span>UNE NOUVELLE FAÇON DE GÉRER VOTRE ATELIER</span><a href="#act-measures">FAIRE DÉFILER <ArrowDown size={14} /></a></div>
      </section>

      <section className="film-intro">
        <p className="film-index"><span>00</span><i /> POUR LES ATELIERS DE COUTURE</p>
        <h2>Le savoir-faire est dans vos mains.<br /><em>L’organisation peut être dans votre poche.</em></h2>
        <p>Un atelier vit au rythme des clients, des tissus, des rendez-vous et des livraisons. Baarasobè vous aide à suivre tout cela, sans multiplier les carnets.</p>
      </section>

      {CHAPTERS.map((chapter) => <Chapter key={chapter.id} chapter={chapter} />)}

      <section id="features" className="film-client">
        <div className="film-client__photo" />
        <div className="film-client__copy">
          <p className="film-index"><span>04</span><i /> VOS CLIENTS, VOS MODÈLES</p>
          <h2>Gardez les références. Retrouvez le fil de chaque relation.</h2>
          <p>Conservez les informations utiles sur vos clients et retrouvez vos modèles et photos de référence au même endroit, selon votre formule.</p>
          <div className="film-client__line"><ShieldCheck size={17} /> Vos informations d’atelier, réunies dans un seul espace.</div>
        </div>
      </section>

      <section id="app-preview" className="film-product">
        <div className="film-product__copy">
          <p className="film-index"><span>05</span><i /> L’APPLICATION EN VRAI</p>
          <h2>Pas une promesse abstraite. Voici votre outil de travail.</h2>
          <p>Retrouvez vos écrans de gestion dans une application conçue pour suivre le quotidien de votre atelier.</p>
          <ul>
            <li><Check size={16} /> Tableau de bord et activité</li>
            <li><Check size={16} /> Commandes et avancement</li>
            <li><Check size={16} /> Suivi de caisse et paiements</li>
          </ul>
          <a className="film-button film-button--solid" href={LOGIN_URL}>Accéder à mon espace <ArrowRight size={17} /></a>
        </div>
        <div className="film-product__visual">
          <div className="film-screen film-screen--back"><img src={appScreen('orders_large.jpg')} alt="Écran réel de suivi des commandes Baarasobè" loading="lazy" /></div>
          <div className="film-screen film-screen--front"><img src={appScreen('dashboard_pro.jpg')} alt="Écran réel du tableau de bord Baarasobè" loading="lazy" /></div>
          <span className="film-product__seal"><Sparkles size={15} /> INTERFACE RÉELLE</span>
        </div>
      </section>

      <section id="philosophy" className="film-quote">
        <p className="film-index"><span>06</span><i /> PENSÉ POUR LE TERRAIN</p>
        <h2>La technologie doit simplifier le travail. Pas le compliquer.</h2>
        <p>Une solution pensée pour les réalités des ateliers de couture africains : aller à l’essentiel, retrouver rapidement l’information et mieux suivre son activité.</p>
      </section>

      <section id="pricing" className="film-pricing">
        <div>
          <p className="film-index"><span>07</span><i /> COMMENCEZ À VOTRE RYTHME</p>
          <h2>Essayez gratuitement.<br /><em>Passez à plus quand vous en avez besoin.</em></h2>
          <p>Une formule gratuite limitée pour découvrir l’application. Les abonnements payants commencent à 1 900 FCFA par mois.</p>
        </div>
        <div className="film-price-stamp"><span>À PARTIR DE</span><strong>1 900</strong><small>FCFA / MOIS</small><span className="film-price-rule" /><span><CreditCard size={14} /> Paiement Mobile Money</span></div>
      </section>

      <section id="faq" className="film-faq">
        <div><p className="film-index"><span>08</span><i /> POUR BIEN COMMENCER</p><h2>Votre atelier peut commencer simplement.</h2></div>
        <div className="film-faq__items">
          <article><span>01</span><div><h3>Faut-il payer pour commencer ?</h3><p>Non. Une formule gratuite limitée est disponible pour découvrir Baarasobè.</p></div></article>
          <article><span>02</span><div><h3>À quoi sert Baarasobè au quotidien ?</h3><p>À centraliser les informations clients, les mensurations, les commandes et le suivi des paiements.</p></div></article>
          <article><span>03</span><div><h3>Comment passer à une formule payante ?</h3><p>Les abonnements commencent à 1 900 FCFA par mois, avec paiement Mobile Money.</p></div></article>
        </div>
      </section>

      <footer className="film-footer">
        <p className="film-brand">Baarasobè</p>
        <h2>Votre prochain point commence ici.</h2>
        <a className="film-button film-button--solid" href={LOGIN_URL}>Créer mon espace <ArrowRight size={17} /></a>
        <div className="film-footer__bottom"><span>© 2026 BAARASOBÈ</span><a href="#hero">REVENIR AU DÉBUT ↑</a></div>
      </footer>
    </main>
  )
}

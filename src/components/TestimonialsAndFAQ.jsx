import { useState, useRef } from 'react'
import { BookOpen, CalendarDays, ChevronDown, ClipboardList, MessageCircle, Wallet } from 'lucide-react'
import { WHATSAPP_SUPPORT_URL } from '../config/links'

const WORKFLOWS = [
  {
    icon: BookOpen,
    title: 'Une mémoire pour les mesures',
    text: 'Retrouvez les mensurations associées aux fiches de vos clients au lieu de reprendre vos notes papier.',
  },
  {
    icon: ClipboardList,
    title: 'Un suivi des commandes',
    text: 'Repérez les confections à traiter, en atelier et prêtes à remettre.',
  },
  {
    icon: Wallet,
    title: 'Des paiements lisibles',
    text: 'Consultez le montant saisi, les acomptes enregistrés et le reste à payer.',
  },
  {
    icon: CalendarDays,
    title: 'Des références à retrouver',
    text: 'Conservez les informations utiles aux modèles et aux tissus de vos commandes.',
  },
]

const FAQS = [
  {
    q: "L'application fonctionne-t-elle sans connexion Internet permanente ?",
    a: "La formule gratuite mentionne un accès PWA hors ligne. Consultez les détails de la formule dans l’application pour connaître les conditions précises de disponibilité.",
  },
  {
    q: "Baarasobè envoie-t-il automatiquement des messages WhatsApp ?",
    a: "Non. L’application permet de préparer un message et de l’ouvrir dans WhatsApp ; vous vérifiez son contenu puis l’envoyez vous-même.",
  },
  {
    q: "Puis-je garder les photos de mes modèles et tissus ?",
    a: "La formule Pro indique l’enregistrement de photos de tissus et de modèles. Les quotas et caractéristiques sont détaillés dans les formules présentées sur cette page.",
  },
]

export default function TestimonialsAndFAQ() {
  const [openFaq, setOpenFaq] = useState(0)
  const containerRef = useRef(null)

  return (
    <section ref={containerRef} id="faq" className="py-24 md:py-36 px-6 md:px-12 bg-baa-cream/40 border-t border-baa-terracotta/10">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="font-mono text-xs text-baa-terracotta uppercase tracking-widest">
            — Une organisation pensée pour l’atelier
          </span>
          <h2 className="font-serif italic text-baa-charcoal text-[clamp(2.5rem,5vw,4.5rem)] font-bold leading-tight mt-3">
            Du carnet au suivi.<br />
            <span className="text-baa-terracotta">Un geste après l’autre.</span>
          </h2>
          <p className="text-baa-muted text-base md:text-lg mt-4 font-light">
            Pas de citations inventées : voici les tâches concrètes que Baarasobè rassemble pour les professionnels de la couture.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-28">
          {WORKFLOWS.map((item) => {
            const Icon = item.icon
            return (
            <div
              key={item.title}
              className="bg-white rounded-4xl p-7 border border-baa-terracotta/10 shadow-lg"
            >
              <div className="w-11 h-11 rounded-2xl bg-baa-salmon/70 text-baa-terracotta grid place-items-center mb-5">
                <Icon size={20} strokeWidth={1.7} />
              </div>
              <h3 className="font-sans font-bold text-baa-charcoal text-base">{item.title}</h3>
              <p className="text-baa-muted text-sm leading-relaxed mt-2">{item.text}</p>
            </div>
            )
          })}
        </div>

        {/* FAQ Section */}
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <span className="font-mono text-xs text-baa-terracotta uppercase tracking-widest">
              — Questions fréquentes
            </span>
            <h3 className="font-serif italic font-bold text-baa-charcoal text-3xl md:text-4xl mt-2">
              Tout ce que vous devez savoir.
            </h3>
          </div>

          <div className="space-y-4">
            {FAQS.map((faq, index) => {
              const isOpen = openFaq === index
              return (
                <div
                  key={faq.q}
                  className="bg-white rounded-3xl border border-baa-terracotta/10 overflow-hidden transition-all duration-300 shadow-sm"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? -1 : index)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${index}`}
                    className="w-full text-left p-6 flex items-center justify-between gap-4 font-sans font-bold text-base md:text-lg text-baa-charcoal hover:text-baa-terracotta transition-colors"
                  >
                    <span>{faq.q}</span>
                    <span className={`p-2 rounded-full bg-baa-cream text-baa-terracotta transition-transform duration-300 flex-shrink-0 ${
                      isOpen ? 'rotate-180 bg-baa-terracotta text-white' : ''
                    }`}>
                      <ChevronDown size={18} />
                    </span>
                  </button>
                  {isOpen && (
                    <div id={`faq-answer-${index}`} className="px-6 pb-6 pt-1 text-baa-muted text-sm md:text-base leading-relaxed font-light border-t border-black/5">
                      {faq.a}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Support WhatsApp */}
          <div className="mt-12 bg-baa-night text-baa-cream rounded-3xl p-6 md:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl border border-baa-terracotta/20">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-green-500/20 flex items-center justify-center text-green-400 flex-shrink-0">
                <MessageCircle size={24} />
              </div>
              <div>
                <h4 className="font-sans font-bold text-base md:text-lg">Une question sur votre atelier ou vos commandes ?</h4>
                <p className="text-xs md:text-sm text-baa-cream/60 mt-0.5">Écrivez à l’assistance Baarasobè sur WhatsApp.</p>
              </div>
            </div>
            <a
              href={WHATSAPP_SUPPORT_URL}
              target="_blank"
              rel="noreferrer"
              className="btn-magnetic px-6 py-3.5 rounded-full bg-baa-success text-white font-bold text-sm whitespace-nowrap flex items-center gap-2 hover:brightness-110 shadow-md"
            >
              <span className="btn-bg-slide bg-white/30 rounded-full" />
              <MessageCircle size={17} />
              <span>Contacter le support WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}


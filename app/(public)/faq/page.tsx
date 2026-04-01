import type { Metadata } from 'next'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'FAQ — Maison Sabathé',
  description:
    'Retrouvez les réponses aux questions fréquentes sur la Maison Sabathé : horaires, click & collect, commandes, livraison.',
}

// ---------------------------------------------------------------------------
// Fallback statique — affiché si aucune entrée en base
// ---------------------------------------------------------------------------

const FAQ_STATIQUE = [
  {
    id: 'static-1',
    question: 'Quels sont vos horaires d\'ouverture ?',
    reponse:
      'La boucherie est ouverte du mardi au vendredi de 8h à 12h30 et de 15h à 19h, et le samedi de 8h à 13h. Nous sommes fermés le dimanche et le lundi.',
  },
  {
    id: 'static-2',
    question: 'Comment fonctionne le Click & Collect ?',
    reponse:
      'Vous commandez en ligne sur ce site, vous choisissez votre créneau de retrait, et vous récupérez votre commande directement en boutique à Ségoufielle. Le règlement se fait sur place.',
  },
  {
    id: 'static-3',
    question: 'À quelle heure puis-je retirer ma commande ?',
    reponse:
      'Si vous commandez avant 12h, vous pouvez retirer votre commande dès 15h le jour même. Si vous commandez après 12h, le retrait est possible dès 8h30 le lendemain matin.',
  },
  {
    id: 'static-4',
    question: 'Proposez-vous la livraison à domicile ?',
    reponse:
      'La livraison à domicile est disponible via notre site e-commerce boucherie-sabathe.fr. Le site que vous consultez est dédié au Click & Collect en boutique.',
  },
  {
    id: 'static-5',
    question: 'Puis-je passer commande par téléphone ?',
    reponse:
      'Oui, vous pouvez nous contacter directement par téléphone pendant les heures d\'ouverture. Vous trouverez nos coordonnées en bas de page.',
  },
]

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function FaqPage() {
  const supabase = createClient()
  const { data } = await supabase
    .from('faq_items')
    .select('id, question, reponse')
    .eq('published', true)
    .is('deleted_at', null)
    .order('ordre', { ascending: true })

  const items = data && data.length > 0 ? data : FAQ_STATIQUE

  return (
    <main>

      {/* ------------------------------------------------------------------ */}
      {/* HERO                                                                */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative bg-charbon min-h-[35vh] flex items-end overflow-hidden">
        <Image
          src="/hero-faq.webp"
          alt=""
          fill
          className="object-cover opacity-40"
          priority
          sizes="100vw"
        />
        <div className="page-container relative py-12 lg:py-16">
          <p className="font-inter text-xs font-medium text-beige-accent uppercase tracking-widest mb-3">
            Questions fréquentes
          </p>
          <h1 className="font-playfair text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight">
            FAQ
          </h1>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* LISTE QUESTIONS / RÉPONSES                                          */}
      {/* ------------------------------------------------------------------ */}
      <section className="section-spacing bg-blanc-casse">
        <div className="page-container">
          <div className="max-w-3xl space-y-3">
            {items.map((item) => (
              <details
                key={item.id}
                className="group rounded-card border border-beige-clair bg-white overflow-hidden"
              >
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none px-6 py-4 font-playfair text-base font-bold text-charbon hover:bg-blanc-casse transition-colors select-none">
                  <span>{item.question}</span>
                  {/* Chevron animé */}
                  <span
                    className="shrink-0 text-beige-dore transition-transform duration-200 group-open:rotate-180"
                    aria-hidden="true"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </span>
                </summary>
                <div
                  className="px-6 pb-5 pt-1 font-inter text-sm text-gris-chaud leading-relaxed rich-content"
                  dangerouslySetInnerHTML={{ __html: item.reponse }}
                />
              </details>
            ))}
          </div>
        </div>
      </section>

    </main>
  )
}

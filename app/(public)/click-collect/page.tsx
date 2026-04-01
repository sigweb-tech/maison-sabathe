import type { Metadata } from 'next'
import Link from 'next/link'
import { ShoppingBag, CalendarCheck, Store, ExternalLink } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Click & Collect — Maison Sabathé',
  description:
    'Commandez en ligne et retirez vos produits en boutique à Ségoufielle. Simple, rapide, sans attente.',
}

const etapes = [
  {
    picto: ShoppingBag,
    numero: '1',
    titre: 'Je commande en ligne',
    description: 'Choisissez vos produits sur le site et validez votre commande. Aucun paiement en ligne — vous réglez directement en boutique.',
  },
  {
    picto: CalendarCheck,
    numero: '2',
    titre: 'Je choisis mon créneau',
    description: 'Sélectionnez votre heure de retrait. Commande avant 12h — retrait dès 15h le jour même. Après 12h — retrait dès 8h30 le lendemain.',
  },
  {
    picto: Store,
    numero: '3',
    titre: 'Je retire en boutique',
    description: 'Votre commande vous attend à la boucherie. Vous réglez sur place et repartez avec vos produits.',
  },
]

export default function ClickCollectPage() {
  return (
    <main>

      {/* ------------------------------------------------------------------ */}
      {/* HERO                                                                */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative bg-charbon min-h-[40vh] flex items-end overflow-hidden">
        <div
          className="absolute inset-0 opacity-25"
          style={{ background: 'radial-gradient(ellipse at 70% 40%, #C4976A 0%, transparent 55%)' }}
          aria-hidden="true"
        />
        <div className="page-container relative py-12 lg:py-16">
          <p className="font-inter text-xs font-medium text-beige-accent uppercase tracking-widest mb-3">
            Commande en ligne
          </p>
          <h1 className="font-playfair text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight">
            Click &amp; Collect
          </h1>
          <p className="mt-4 font-inter text-base text-white/70 max-w-lg leading-relaxed">
            Commandez depuis chez vous, retirez en boutique à Ségoufielle. Simple, rapide, sans attente.
          </p>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* TITRE EXPLICATIF + 3 ÉTAPES                                         */}
      {/* ------------------------------------------------------------------ */}
      <section className="section-spacing bg-blanc-casse">
        <div className="page-container space-y-10">

          <div className="max-w-2xl">
            <h2 className="font-playfair text-3xl lg:text-4xl font-bold text-charbon">
              Comment ça marche ?
            </h2>
            <p className="mt-3 font-inter text-base text-gris-chaud leading-relaxed">
              Le Click &amp; Collect, c&apos;est la liberté de choisir vos produits en avance et de les récupérer quand vous le souhaitez, sans file d&apos;attente.
            </p>
          </div>

          <ol className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {etapes.map((etape) => {
              const Picto = etape.picto
              return (
                <li key={etape.numero} className="flex flex-col gap-4">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center justify-center w-12 h-12 rounded-full bg-beige-dore/20 text-beige-dore shrink-0">
                      <Picto size={22} />
                    </div>
                    <span className="font-playfair text-4xl font-bold text-charbon/10 leading-none select-none">
                      {etape.numero}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <p className="font-playfair text-lg font-bold text-charbon">{etape.titre}</p>
                    <p className="font-inter text-sm text-gris-chaud leading-relaxed">{etape.description}</p>
                  </div>
                </li>
              )
            })}
          </ol>

        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* LIENS VERS CATÉGORIES / LOTS                                        */}
      {/* ------------------------------------------------------------------ */}
      <section className="section-spacing bg-white">
        <div className="page-container space-y-6">
          <h2 className="font-playfair text-2xl lg:text-3xl font-bold text-charbon">
            Commencer ma commande
          </h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/nos-produits" className="btn-primary inline-flex">
              Nos produits
            </Link>
            <Link href="/lots-perennes" className="btn-secondary inline-flex">
              Nos lots du quotidien
            </Link>
            <Link href="/lots-saisons" className="btn-secondary inline-flex">
              Nos lots de saison
            </Link>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* SECOND HERO — Livraison à domicile                                  */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative bg-charbon overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{ background: 'radial-gradient(ellipse at 30% 50%, #C4976A 0%, transparent 60%)' }}
          aria-hidden="true"
        />
        <div className="page-container relative py-16 lg:py-24">
          <div className="max-w-xl space-y-5">
            <p className="font-inter text-xs font-medium text-beige-accent uppercase tracking-widest">
              Livraison à domicile
            </p>
            <h2 className="font-playfair text-3xl lg:text-4xl font-bold text-white leading-snug">
              Vous préférez être livré chez vous ?
            </h2>
            <p className="font-inter text-base text-white/70 leading-relaxed">
              Notre site e-commerce vous permet de commander en livraison directement à votre adresse. Même sélection, même qualité artisanale.
            </p>
            <a
              href="https://boucherie-sabathe.fr"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 btn-primary"
            >
              Commander en livraison
              <ExternalLink size={15} />
            </a>
          </div>
        </div>
      </section>

    </main>
  )
}

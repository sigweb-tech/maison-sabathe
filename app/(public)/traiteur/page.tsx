import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { GalerieTraiteur } from './_galerie'
import { ContactTraiteurForm } from './_contact-form'

export const metadata: Metadata = {
  title: 'Traiteur — Maison Sabathé',
  description:
    'Maison Sabathé assure la prestation traiteur pour vos mariages, anniversaires et événements à Ségoufielle. Découvrez notre sélection et contactez-nous.',
}

async function getProduitsTraiteur() {
  const supabase = createClient()
  const { data } = await supabase
    .from('produits_traiteur')
    .select('id, titre, prix, image')
    .eq('published', true)
    .is('deleted_at', null)
    .order('ordre', { ascending: true })
  return data ?? []
}

export default async function TraiteurPage() {
  const produits = await getProduitsTraiteur()

  return (
    <main>

      {/* ------------------------------------------------------------------ */}
      {/* ACCROCHE                                                            */}
      {/* ------------------------------------------------------------------ */}
      <section className="bg-beige-clair border-b border-beige-dore/20">
        <div className="page-container py-8 lg:py-10 text-center">
          <p className="font-playfair italic text-xl lg:text-2xl text-charbon leading-relaxed max-w-2xl mx-auto">
            Mariage, anniversaire, repas de famille&nbsp;— faites confiance à la Maison Sabathé pour sublimer votre table.
          </p>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* HERO                                                                */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative bg-charbon min-h-[38vh] flex items-end overflow-hidden">
        <div
          className="absolute inset-0 opacity-25"
          style={{ background: 'radial-gradient(ellipse at 60% 40%, #C4976A 0%, transparent 55%)' }}
          aria-hidden="true"
        />
        <div className="page-container relative py-12 lg:py-16">
          <p className="font-inter text-xs font-medium text-beige-accent uppercase tracking-widest mb-3">
            Sur commande
          </p>
          <h1 className="font-playfair text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight">
            Traiteur
          </h1>
          <p className="mt-4 font-inter text-base text-white/70 max-w-lg leading-relaxed">
            Nos préparations artisanales pour vos événements. Découvrez notre sélection et contactez-nous pour un devis personnalisé.
          </p>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* LISTE PRODUITS TRAITEUR                                             */}
      {/* ------------------------------------------------------------------ */}
      <section className="section-spacing bg-blanc-casse">
        <div className="page-container space-y-8">
          <h2 className="font-playfair text-3xl lg:text-4xl font-bold text-charbon">
            Nos préparations
          </h2>

          {produits.length === 0 ? (
            <p className="font-inter text-gris-chaud">
              Notre sélection traiteur sera bientôt disponible. Contactez-nous directement.
            </p>
          ) : (
            <GalerieTraiteur produits={produits} />
          )}
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* FORMULAIRE DE CONTACT                                               */}
      {/* ------------------------------------------------------------------ */}
      <section className="section-spacing bg-white">
        <div className="page-container">
          <div className="max-w-2xl space-y-8">
            <div>
              <h2 className="font-playfair text-3xl lg:text-4xl font-bold text-charbon">
                Nous contacter
              </h2>
              <p className="mt-3 font-inter text-base text-gris-chaud leading-relaxed">
                Un événement à préparer ? Décrivez-nous votre projet et nous vous recontacterons pour établir un devis sur mesure.
              </p>
            </div>
            <ContactTraiteurForm />
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* LIENS VERS CATÉGORIES / LOTS                                        */}
      {/* ------------------------------------------------------------------ */}
      <section className="section-spacing bg-blanc-casse">
        <div className="page-container space-y-4">
          <p className="font-inter text-sm font-medium text-gris-chaud">
            Découvrez aussi notre gamme en boutique
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/nos-produits" className="btn-secondary inline-flex">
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

    </main>
  )
}

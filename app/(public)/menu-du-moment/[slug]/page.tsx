import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import type { ImageGalerie } from '@/types/database'
import { GalerieMenu } from './_galerie'
import { ContactMenuForm } from './_contact-form'

type Props = { params: { slug: string } }

// ---------------------------------------------------------------------------
// Metadata
// ---------------------------------------------------------------------------

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const supabase = createClient()
  const { data } = await supabase
    .from('menus_du_moment')
    .select('titre, accroche')
    .eq('slug', params.slug)
    .eq('published', true)
    .is('deleted_at', null)
    .single()

  if (!data) return {}

  return {
    title: `${data.titre} — Maison Sabathé`,
    description:
      data.accroche ||
      `Découvrez ${data.titre}, le menu du moment de la Maison Sabathé, boucherie artisanale à Ségoufielle.`,
  }
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function MenuDuMomentPage({ params }: Props) {
  const supabase = createClient()

  const { data: menu } = await supabase
    .from('menus_du_moment')
    .select('*')
    .eq('slug', params.slug)
    .eq('published', true)
    .is('deleted_at', null)
    .single()

  if (!menu) notFound()

  const images: ImageGalerie[] = Array.isArray(menu.images)
    ? (menu.images as ImageGalerie[]).filter((img) => img?.url)
    : []

  return (
    <main>

      {/* ------------------------------------------------------------------ */}
      {/* HERO                                                                */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative bg-charbon min-h-[38vh] flex items-end overflow-hidden">
        {images[0]?.url && (
          <div
            className="absolute inset-0 bg-cover bg-center opacity-30"
            style={{ backgroundImage: `url(${images[0].url})` }}
            aria-hidden="true"
          />
        )}
        <div
          className="absolute inset-0 opacity-40"
          style={{ background: 'linear-gradient(to top, rgba(30,25,20,0.9) 0%, transparent 60%)' }}
          aria-hidden="true"
        />
        <div className="page-container relative py-12 lg:py-16">
          <p className="font-inter text-xs font-medium text-beige-accent uppercase tracking-widest mb-3">
            Menu du moment
          </p>
          <h1 className="font-playfair text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight">
            {menu.titre}
          </h1>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* GALERIE                                                             */}
      {/* ------------------------------------------------------------------ */}
      {images.length > 0 && (
        <section className="section-spacing bg-blanc-casse">
          <div className="page-container">
            <div className="max-w-3xl mx-auto">
              <GalerieMenu images={images} titre={menu.titre} />
            </div>
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* ACCROCHE                                                            */}
      {/* ------------------------------------------------------------------ */}
      {menu.accroche && (
        <section className="section-spacing bg-white">
          <div className="page-container">
            <div className="max-w-2xl mx-auto text-center">
              <p className="font-playfair italic text-2xl lg:text-3xl text-charbon leading-relaxed">
                {menu.accroche}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* CONTENU RICHE                                                       */}
      {/* ------------------------------------------------------------------ */}
      {menu.contenu && (
        <section className="section-spacing bg-blanc-casse">
          <div className="page-container">
            <div
              className="max-w-3xl mx-auto prose prose-sm max-w-none font-inter text-gris-chaud leading-relaxed"
              dangerouslySetInnerHTML={{ __html: menu.contenu }}
            />
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* FORMULAIRE                                                          */}
      {/* ------------------------------------------------------------------ */}
      <section className="section-spacing bg-white">
        <div className="page-container">
          <div className="max-w-2xl space-y-8">
            <div>
              <h2 className="font-playfair text-3xl lg:text-4xl font-bold text-charbon">
                Je suis intéressé
              </h2>
              <p className="mt-3 font-inter text-base text-gris-chaud leading-relaxed">
                Laissez-nous vos coordonnées et nous vous recontacterons pour préparer votre commande.
              </p>
            </div>
            <ContactMenuForm confirmationTexte={menu.confirmation ?? null} />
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
            <Link href="/nos-produits" className="btn-secondary inline-flex">Nos produits</Link>
            <Link href="/lots-perennes" className="btn-secondary inline-flex">Nos lots du quotidien</Link>
            <Link href="/lots-saisons" className="btn-secondary inline-flex">Nos lots de saison</Link>
          </div>
        </div>
      </section>

    </main>
  )
}

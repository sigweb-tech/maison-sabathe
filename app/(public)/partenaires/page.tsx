import type { Metadata } from 'next'
import Image from 'next/image'

import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Nos partenaires — Maison Sabathé',
  description:
    'Découvrez les éleveurs, artisans et producteurs locaux qui travaillent avec la Maison Sabathé, boucherie artisanale à Ségoufielle.',
}

async function getHeroImageUrl(): Promise<string> {
  const supabase = createClient()
  const { data } = await supabase
    .from('parametres')
    .select('valeur')
    .eq('cle', 'partenaires_hero_image')
    .single()
  return data?.valeur ?? ''
}

export default async function PartenairesPage() {
  const supabase = createClient()
  const [{ data }, heroImageUrl] = await Promise.all([
    supabase
      .from('partenaires')
      .select('id, nom, description, image, lien')
      .eq('published', true)
      .is('deleted_at', null)
      .order('ordre', { ascending: true }),
    getHeroImageUrl(),
  ])

  const partenaires = data ?? []

  return (
    <main>

      {/* ------------------------------------------------------------------ */}
      {/* HERO                                                                */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative bg-charbon min-h-[40vh] flex items-end overflow-hidden">
        {heroImageUrl ? (
          <Image
            src={heroImageUrl}
            alt="Partenaires Maison Sabathé"
            fill
            className="object-cover opacity-40"
            priority
            sizes="100vw"
            unoptimized
          />
        ) : (
          <div
            className="absolute inset-0 opacity-20"
            style={{ background: 'radial-gradient(ellipse at 40% 60%, #C4976A 0%, transparent 55%)' }}
            aria-hidden="true"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-charbon/60 to-transparent" aria-hidden="true" />
        <div className="page-container relative py-12 lg:py-16">
          <p className="font-inter text-xs font-medium text-beige-accent uppercase tracking-widest mb-3">
            Ils travaillent avec nous
          </p>
          <h1 className="font-playfair text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight">
            Nos partenaires
          </h1>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* LISTE PARTENAIRES — layout éditorial                               */}
      {/* ------------------------------------------------------------------ */}
      {partenaires.length === 0 ? (
        <section className="section-spacing bg-blanc-casse">
          <div className="page-container">
            <p className="font-inter text-gris-chaud">
              Nos partenaires seront présentés prochainement.
            </p>
          </div>
        </section>
      ) : (
        <div>
          {partenaires.map((p, index) => {
            const isEven = index % 2 === 0

            return (
              <section
                key={p.id}
                className={`py-16 lg:py-24 ${isEven ? 'bg-blanc-casse' : 'bg-white'}`}
              >
                <div className="page-container">
                  <div className={`flex flex-col lg:flex-row gap-10 lg:gap-16 items-center ${!isEven ? 'lg:flex-row-reverse' : ''}`}>

                    {/* Image */}
                    <div className="w-full lg:w-5/12 shrink-0">
                      <div className="relative aspect-[4/3] rounded-card overflow-hidden bg-beige-clair shadow-md">
                        {p.image ? (
                          <Image
                            src={p.image}
                            alt={p.nom}
                            fill
                            className="object-cover"
                            sizes="(max-width: 1024px) 100vw, 42vw"
                            unoptimized
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="font-playfair text-5xl text-beige-dore/30 italic">
                              {p.nom.charAt(0)}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Contenu */}
                    <div className="w-full lg:w-7/12 space-y-5">
                      <div className="space-y-2">
                        <p className="font-inter text-xs font-medium text-beige-dore uppercase tracking-widest">
                          Partenaire
                        </p>
                        <h2 className="font-playfair text-3xl lg:text-4xl font-bold text-charbon leading-tight">
                          {p.nom}
                        </h2>
                      </div>

                      {p.description && (
                        <div
                          className="font-inter text-base text-gris-chaud leading-relaxed rich-content"
                          dangerouslySetInnerHTML={{ __html: p.description }}
                        />
                      )}

                      {p.lien && (
                        <a
                          href={p.lien}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 font-inter text-sm font-medium text-charbon border border-charbon/30 rounded-btn px-5 py-2.5 hover:bg-charbon hover:text-white hover:border-charbon transition-all"
                        >
                          Découvrir
                          <span aria-hidden="true">→</span>
                        </a>
                      )}
                    </div>

                  </div>
                </div>
              </section>
            )
          })}
        </div>
      )}

    </main>
  )
}

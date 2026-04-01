import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Notre histoire — Maison Sabathé',
  description:
    'Découvrez l\'histoire de la Maison Sabathé, boucherie artisanale Père & Fils à Ségoufielle (32600), transmise de génération en génération.',
}

const KEYS = [
  'histoire_hero_image',
  'histoire_titre',
  'histoire_accroche',
  'histoire_texte',
  'histoire_image',
  'histoire_accroche_partenaires',
] as const

async function getHistoireParams() {
  const supabase = createClient()
  const { data } = await supabase
    .from('parametres')
    .select('cle, valeur')
    .in('cle', [...KEYS])
  return Object.fromEntries((data ?? []).map((p) => [p.cle, p.valeur])) as Record<
    (typeof KEYS)[number],
    string
  >
}

export default async function NotreHistoirePage() {
  const p = await getHistoireParams()

  const titre = p.histoire_titre || 'Un savoir-faire transmis de père en fils.'
  const accroche =
    p.histoire_accroche ||
    'La Maison Sabathé, c\'est l\'histoire d\'une famille de bouchers installée à Ségoufielle depuis plusieurs générations.'
  const texte = p.histoire_texte || ''
  const accrochePartenaires =
    p.histoire_accroche_partenaires ||
    'Notre démarche repose sur des partenaires de confiance — éleveurs, artisans et producteurs locaux avec qui nous travaillons depuis des années.'

  return (
    <main>

      {/* ------------------------------------------------------------------ */}
      {/* HERO                                                                */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative bg-charbon min-h-[40vh] flex items-end overflow-hidden">
        {p.histoire_hero_image ? (
          <Image
            src={p.histoire_hero_image}
            alt="Notre histoire — Maison Sabathé"
            fill
            className="object-cover opacity-40"
            priority
          />
        ) : (
          <div
            className="absolute inset-0 opacity-25"
            style={{ background: 'radial-gradient(ellipse at 30% 60%, #C4976A 0%, transparent 55%)' }}
            aria-hidden="true"
          />
        )}
        <div className="page-container relative py-12 lg:py-16">
          <p className="font-inter text-xs font-medium text-beige-accent uppercase tracking-widest mb-3">
            Boucherie artisanale — Ségoufielle
          </p>
          <h1 className="font-playfair text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight">
            Notre histoire
          </h1>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* BLOC PRINCIPAL — image sticky desktop + texte                       */}
      {/* ------------------------------------------------------------------ */}
      <section className="bg-blanc-casse section-spacing">
        <div className="page-container">
          <div className="lg:grid lg:grid-cols-2 lg:gap-16 lg:items-start">

            {/* Image — sticky sur desktop, normale sur mobile */}
            <div className="lg:sticky lg:top-24 mb-8 lg:mb-0">
              <div className="relative aspect-[3/4] rounded-card overflow-hidden bg-beige-clair">
                {p.histoire_image ? (
                  <Image
                    src={p.histoire_image}
                    alt="Maison Sabathé"
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-beige-clair to-[#e8ddd0]">
                    <span className="font-playfair text-5xl text-beige-dore/40 italic">Père &amp; Fils</span>
                    <span className="font-inter text-sm text-gris-chaud/50 tracking-widest uppercase">
                      Depuis plusieurs générations
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Contenu textuel */}
            <div className="space-y-8">

              <div className="space-y-4">
                <p className="font-inter text-xs font-medium text-beige-dore uppercase tracking-widest">
                  Qui sommes-nous
                </p>
                <h2 className="font-playfair text-3xl lg:text-4xl font-bold text-charbon leading-snug">
                  {titre}
                </h2>
                <p className="font-playfair italic text-lg text-gris-chaud leading-relaxed">
                  {accroche}
                </p>
              </div>

              {texte && (
                <div
                  className="font-inter text-base text-gris-chaud leading-relaxed rich-content"
                  dangerouslySetInnerHTML={{ __html: texte }}
                />
              )}

            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* PARTENAIRES                                                         */}
      {/* ------------------------------------------------------------------ */}
      <section className="section-gold">
        <div className="page-container py-16 lg:py-20">
          <div className="max-w-2xl space-y-6">
            <p className="font-inter text-xs font-medium text-white/60 uppercase tracking-widest">
              Nos partenaires
            </p>
            <div
              className="font-inter text-base leading-relaxed rich-content [&_p]:text-white/80 [&_strong]:text-white [&_em]:text-white/80 [&_u]:text-white/80"
              dangerouslySetInnerHTML={{ __html: accrochePartenaires }}
            />
            <Link
              href="/partenaires"
              className="inline-flex items-center justify-center px-6 py-3 rounded-btn border border-white/40 text-white font-inter text-sm font-medium hover:bg-white/10 transition-colors"
            >
              Découvrir nos partenaires
            </Link>
          </div>
        </div>
      </section>

    </main>
  )
}

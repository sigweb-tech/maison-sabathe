import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import type { ImageGalerie } from '@/types/database'

export const metadata: Metadata = {
  title: 'Maison Sabathé — Boucherie artisanale à Ségoufielle',
  description:
    'Boucherie artisanale Père & Fils à Ségoufielle (32600). Viandes sélectionnées, découpe sur place, commande en click & collect.',
}

// ---------------------------------------------------------------------------
// Fetch helpers
// ---------------------------------------------------------------------------

async function getMenuDuMoment() {
  const supabase = createClient()
  const { data } = await supabase
    .from('menus_du_moment')
    .select('id, titre, accroche, images')
    .eq('published', true)
    .is('deleted_at', null)
    .limit(1)
    .single()
  return data ?? null
}

async function getSuggestionsFetes() {
  const supabase = createClient()
  const { data } = await supabase
    .from('suggestions_fetes')
    .select('id, titre, accroche, images')
    .eq('published', true)
    .is('deleted_at', null)
    .limit(1)
    .single()
  return data ?? null
}

async function getLotsFlash() {
  const supabase = createClient()
  const now = new Date().toISOString()
  const { data } = await supabase
    .from('lots_flash')
    .select('id, slug, nom, phrase_accroche, images, jour_semaine, date_expiration')
    .eq('published', true)
    .is('deleted_at', null)
    .lte('date_publication', now)
    .gt('date_expiration', now)
  return data ?? []
}

async function getHistoireVignette() {
  const supabase = createClient()
  const { data } = await supabase
    .from('parametres')
    .select('cle, valeur')
    .in('cle', ['histoire_vignette_image', 'histoire_vignette_titre', 'histoire_vignette_accroche'])
  return Object.fromEntries((data ?? []).map((p) => [p.cle, p.valeur])) as Record<string, string>
}

async function getCategoriesMisesEnAvant() {
  const supabase = createClient()
  const { data } = await supabase
    .from('categories')
    .select('id, slug, nom, phrase_accroche, image')
    .eq('published', true)
    .eq('mise_en_avant', true)
    .is('deleted_at', null)
    .order('mise_en_avant_ordre', { ascending: true })
    .limit(3)
  return data ?? []
}

async function getLotsPerennesMisEnAvant() {
  const supabase = createClient()
  const { data } = await supabase
    .from('lots_perennes')
    .select('id, slug, nom, phrase_accroche, images, en_stock')
    .eq('published', true)
    .eq('mise_en_avant', true)
    .is('deleted_at', null)
    .order('mise_en_avant_ordre', { ascending: true })
    .limit(3)
  return data ?? []
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function HomePage() {
  const [menuDuMoment, suggestionsFetes, lotsFlash, categories, lotsPerennes, histoireVignette] =
    await Promise.all([
      getMenuDuMoment(),
      getSuggestionsFetes(),
      getLotsFlash(),
      getCategoriesMisesEnAvant(),
      getLotsPerennesMisEnAvant(),
      getHistoireVignette(),
    ])

  return (
    <>
      {/* ------------------------------------------------------------------ */}
      {/* 1. HERO                                                             */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative bg-charbon min-h-[55vh] lg:min-h-[65vh] flex items-center overflow-hidden">
        <Image
          src="/hero-home.webp"
          alt="Étal de la boucherie Maison Sabathé"
          fill
          className="object-cover opacity-50"
          priority
          sizes="100vw"
        />
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(to right, rgba(26,26,26,0.75) 0%, rgba(26,26,26,0.3) 100%)' }}
          aria-hidden="true"
        />
        <div className="page-container relative py-16 lg:py-24">
          <div className="max-w-2xl space-y-6">
            <p className="font-inter text-sm font-medium text-beige-accent uppercase tracking-widest">
              Boucherie artisanale — Ségoufielle (32600)
            </p>
            <h1 className="font-playfair text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight">
              Le goût du vrai,
              <br />
              <span className="text-beige-accent">depuis plusieurs générations.</span>
            </h1>
            <p className="font-inter text-base text-white/70 leading-relaxed max-w-lg">
              Viandes sélectionnées avec soin, découpées sur place par nos bouchers. Commandez en
              ligne, retirez en boutique.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/nos-produits" className="btn-primary">
                Découvrir nos produits
              </Link>
              <Link
                href="/click-collect"
                className="inline-flex items-center justify-center px-6 py-3 rounded-btn border border-white/40 text-white font-inter text-sm font-medium hover:bg-white/10 transition-colors"
              >
                Click &amp; Collect
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 2. MENU DU MOMENT (conditionnel admin)                              */}
      {/* ------------------------------------------------------------------ */}
      {menuDuMoment && (
        <section className="section-spacing bg-blanc-casse">
          <div className="page-container">
            <div className="lg:grid lg:grid-cols-2 lg:gap-12 lg:items-center gap-8">
              {/* Image */}
              <div className="relative aspect-[4/3] rounded-card overflow-hidden bg-beige-clair mb-6 lg:mb-0">
                {(menuDuMoment.images as ImageGalerie[] | null)?.[0]?.url ? (
                  <Image
                    src={(menuDuMoment.images as ImageGalerie[])[0].url}
                    alt={menuDuMoment.titre}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                ) : (
                  <div className="absolute inset-0 bg-beige-clair" />
                )}
              </div>
              {/* Contenu */}
              <div className="space-y-4">
                <p className="font-inter text-xs font-medium text-beige-dore uppercase tracking-widest">
                  Menu du moment
                </p>
                <h2 className="font-playfair text-h2 font-bold text-charbon">{menuDuMoment.titre}</h2>
                {menuDuMoment.accroche && (
                  <p className="font-inter text-base text-gris-chaud leading-relaxed">
                    {menuDuMoment.accroche}
                  </p>
                )}
                <Link href="/menu-du-moment" className="btn-primary inline-flex">
                  En savoir plus
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* 3. SUGGESTIONS DES FÊTES (conditionnel admin)                       */}
      {/* ------------------------------------------------------------------ */}
      {suggestionsFetes && (
        <section className="section-spacing section-gold">
          <div className="page-container">
            <div className="lg:grid lg:grid-cols-2 lg:gap-12 lg:items-center gap-8">
              {/* Contenu */}
              <div className="space-y-4 mb-6 lg:mb-0">
                <p className="font-inter text-xs font-medium text-white/60 uppercase tracking-widest">
                  Suggestions des fêtes
                </p>
                <h2 className="font-playfair text-h2 font-bold text-white">{suggestionsFetes.titre}</h2>
                {suggestionsFetes.accroche && (
                  <p className="font-inter text-base text-white/75 leading-relaxed">
                    {suggestionsFetes.accroche}
                  </p>
                )}
                <Link
                  href="/suggestions-fetes"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-btn border border-white/40 text-white font-inter text-sm font-medium hover:bg-white/10 transition-colors"
                >
                  Voir les suggestions
                </Link>
              </div>
              {/* Image */}
              <div className="relative aspect-[4/3] rounded-card overflow-hidden bg-beige-clair">
                {(suggestionsFetes.images as ImageGalerie[] | null)?.[0]?.url ? (
                  <Image
                    src={(suggestionsFetes.images as ImageGalerie[])[0].url}
                    alt={suggestionsFetes.titre}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                ) : (
                  <div className="absolute inset-0 bg-beige-clair" />
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* 4. LOT FLASH (conditionnel admin + programmation)                   */}
      {/* ------------------------------------------------------------------ */}
      {lotsFlash.length > 0 && (() => {
        const lot = lotsFlash[0]
        const imageUrl = (lot.images as ImageGalerie[] | null)?.[0]?.url
        return (
          <section className="py-8 bg-blanc-casse">
            <div className="page-container">
              <div className="rounded-card bg-charbon text-white overflow-hidden">
                <Link
                  href={`/lot-flash/${lot.slug}`}
                  className="group flex items-stretch hover:opacity-95 transition-opacity"
                >
                  {/* Image */}
                  <div className="relative w-36 sm:w-56 flex-none bg-charbon/50">
                    {imageUrl ? (
                      <Image
                        src={imageUrl}
                        alt={lot.nom}
                        fill
                        className="object-cover opacity-80 group-hover:opacity-90 transition-opacity"
                        sizes="(max-width: 640px) 144px, 224px"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-white/5" />
                    )}
                  </div>
                  {/* Contenu */}
                  <div className="flex-1 flex items-center gap-4 px-5 py-4">
                    <div className="flex-1 space-y-1 min-w-0">
                      <span className="inline-flex px-2 py-0.5 bg-beige-dore text-charbon font-inter text-xs font-medium rounded-btn">
                        Offre limitée
                      </span>
                      <p className="font-playfair text-lg sm:text-xl font-bold text-white leading-snug">{lot.nom}</p>
                      {lot.phrase_accroche && (
                        <p className="font-inter text-sm text-white/60 line-clamp-2">{lot.phrase_accroche}</p>
                      )}
                    </div>
                    <span className="flex-none inline-flex items-center justify-center px-5 py-2 rounded-btn border border-white/40 text-white font-inter text-sm font-medium hover:bg-white/10 transition-colors hidden sm:inline-flex">
                      Voir le lot
                    </span>
                  </div>
                </Link>
              </div>
            </div>
          </section>
        )
      })()}

      {/* ------------------------------------------------------------------ */}
      {/* 5. HISTOIRE                                                         */}
      {/* ------------------------------------------------------------------ */}
      <section className="section-spacing section-gold">
        <div className="page-container">
          <div className="lg:grid lg:grid-cols-2 lg:gap-12 lg:items-center gap-8">
            {/* Image */}
            <div className="relative aspect-[4/3] rounded-card overflow-hidden bg-charbon/30 mb-6 lg:mb-0">
              {histoireVignette.histoire_vignette_image ? (
                <Image
                  src={histoireVignette.histoire_vignette_image}
                  alt="Notre histoire — Maison Sabathé"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="font-playfair text-4xl text-white/20 italic">Père &amp; Fils</span>
                </div>
              )}
            </div>
            {/* Contenu */}
            <div className="space-y-4">
              <p className="font-inter text-xs font-medium text-white/60 uppercase tracking-widest">
                Notre histoire
              </p>
              <h2 className="font-playfair text-h2 font-bold text-white">
                {histoireVignette.histoire_vignette_titre || 'Un savoir-faire transmis depuis plusieurs générations.'}
              </h2>
              <p className="font-playfair italic text-lg text-white/75 leading-relaxed">
                {histoireVignette.histoire_vignette_accroche || 'Père & Fils, boucherie artisanale à Ségoufielle depuis plusieurs générations.'}
              </p>
              <Link
                href="/notre-histoire"
                className="inline-flex items-center justify-center px-6 py-3 rounded-btn border border-white/40 text-white font-inter text-sm font-medium hover:bg-white/10 transition-colors"
              >
                Découvrir notre histoire
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 6. CATÉGORIES PRODUITS (3 mises en avant)                           */}
      {/* ------------------------------------------------------------------ */}
      <section className="section-spacing bg-blanc-casse">
        <div className="page-container space-y-8">
          <div>
            <h2 className="font-playfair text-h2 font-bold text-charbon">Nos produits</h2>
            <p className="mt-2 font-inter text-base text-gris-chaud">
              Une sélection de viandes et spécialités pour toutes les occasions.
            </p>
          </div>

          {categories.length > 0 ? (
            <ul className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-pl-4 pb-2 -mx-4 px-4 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-5 sm:overflow-visible sm:snap-none sm:scroll-pl-0 sm:mx-0 sm:px-0 sm:pb-0">
              {categories.map((cat) => (
                <li key={cat.id} className="flex-none w-[78vw] snap-start sm:flex-auto sm:w-auto">
                  <Link
                    href={`/nos-produits/${cat.slug}`}
                    className="group block relative rounded-card overflow-hidden bg-charbon aspect-[4/3] shadow-sm hover:shadow-md transition-shadow"
                  >
                    {cat.image ? (
                      <Image
                        src={cat.image}
                        alt={cat.nom}
                        fill
                        className="object-cover opacity-70 group-hover:opacity-60 group-hover:scale-105 transition-all duration-300"
                        sizes="(max-width: 640px) 78vw, (max-width: 1024px) 50vw, 33vw"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-charbon to-[#333]" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-5">
                      <p className="font-playfair text-xl font-bold text-white">{cat.nom}</p>
                      {cat.phrase_accroche && (
                        <p className="mt-1 font-inter text-sm text-white/70 line-clamp-1">
                          {cat.phrase_accroche}
                        </p>
                      )}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="font-inter text-gris-chaud">
              Retrouvez nos produits dans la boutique.
            </p>
          )}

          <div>
            <Link href="/nos-produits" className="btn-secondary inline-flex">
              Voir tous nos produits
            </Link>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 7. LOTS PÉRENNES (3 mises en avant)                                 */}
      {/* ------------------------------------------------------------------ */}
      <section className="section-spacing section-gold">
        <div className="page-container space-y-8">
          <div>
            <h2 className="font-playfair text-h2 font-bold text-white">Nos lots du quotidien</h2>
            <p className="mt-2 font-inter text-base text-white/75">
              Des lots composés avec soin, disponibles toute l&apos;année.
            </p>
          </div>

          {lotsPerennes.length > 0 ? (
            <ul className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-pl-4 pb-2 -mx-4 px-4 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-5 sm:overflow-visible sm:snap-none sm:scroll-pl-0 sm:mx-0 sm:px-0 sm:pb-0">
              {lotsPerennes.map((lot) => {
                const imageUrl = (lot.images as ImageGalerie[] | null)?.[0]?.url
                return (
                  <li key={lot.id} className="flex-none w-[78vw] snap-start sm:flex-auto sm:w-auto">
                    <Link
                      href={`/lot-perenne/${lot.slug}`}
                      className="group flex flex-col h-full bg-white rounded-card border border-beige-clair shadow-sm hover:shadow-md transition-shadow overflow-hidden"
                    >
                      <div className="relative aspect-[4/3] bg-blanc-casse overflow-hidden">
                        {imageUrl ? (
                          <Image
                            src={imageUrl}
                            alt={lot.nom}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                            sizes="(max-width: 640px) 78vw, (max-width: 1024px) 50vw, 33vw"
                          />
                        ) : (
                          <div className="absolute inset-0 bg-beige-clair" />
                        )}
                        {!lot.en_stock && (
                          <span className="badge-rupture absolute top-2 left-2">
                            Rupture de stock
                          </span>
                        )}
                      </div>
                      <div className="p-4 space-y-1 flex-1 bg-charbon">
                        <p className="font-playfair text-base font-bold text-white leading-snug">
                          {lot.nom}
                        </p>
                        {lot.phrase_accroche && (
                          <p className="font-inter text-sm text-white/60 line-clamp-2">
                            {lot.phrase_accroche}
                          </p>
                        )}
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="font-inter text-white/75">
              Retrouvez nos lots du quotidien dans la boutique.
            </p>
          )}

          <div>
            <Link href="/lots-perennes" className="inline-flex items-center justify-center px-6 py-3 rounded-btn border border-white/40 text-white font-inter text-sm font-medium hover:bg-white/10 transition-colors">
              Voir tous nos lots du quotidien
            </Link>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 8. AVIS GOOGLE                                                       */}
      {/* ------------------------------------------------------------------ */}
      <section className="section-spacing bg-blanc-casse">
        <div className="page-container space-y-6">
          <h2 className="font-playfair text-h2 font-bold text-charbon text-center">
            Ce que disent nos clients
          </h2>
          {/* Placeholder — intégration Google Reviews à connecter */}
          <div className="rounded-card border border-beige-clair bg-white p-8 text-center">
            <p className="font-inter text-sm text-gris-chaud">
              Les avis Google seront affichés ici.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}

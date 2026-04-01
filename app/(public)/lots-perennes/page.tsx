import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import type { ImageGalerie } from '@/types/database'

export const metadata: Metadata = {
  title: 'Nos lots du quotidien — Maison Sabathé',
  description:
    'Découvrez nos lots du quotidien composés avec soin, disponibles toute l\'année chez Maison Sabathé, boucherie artisanale à Ségoufielle.',
}

// ---------------------------------------------------------------------------
// Fetch helpers
// ---------------------------------------------------------------------------

async function getLotsPerennes() {
  const supabase = createClient()
  const { data } = await supabase
    .from('lots_perennes')
    .select('id, slug, nom, phrase_accroche, images, en_stock')
    .eq('published', true)
    .is('deleted_at', null)
    .order('ordre', { ascending: true })
    .order('id',    { ascending: true })
  return data ?? []
}

async function getLotFlashActif() {
  const supabase = createClient()
  const now = new Date().toISOString()
  const { data } = await supabase
    .from('lots_flash')
    .select('id, slug, nom, phrase_accroche, images, jour_semaine')
    .eq('published', true)
    .is('deleted_at', null)
    .lte('date_publication', now)
    .gt('date_expiration', now)
    .limit(1)
    .single()
  return data ?? null
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function LotsPerennesPage() {
  const [lots, lotFlash] = await Promise.all([
    getLotsPerennes(),
    getLotFlashActif(),
  ])

  return (
    <main className="bg-blanc-casse min-h-screen">
      <div className="page-container py-10 lg:py-14">
        <div className="flex gap-10 items-start">

          {/* Contenu principal */}
          <div className="flex-1 min-w-0 space-y-10 pb-24 lg:pb-0">

        {/* ---------------------------------------------------------------- */}
        {/* Titre                                                             */}
        {/* ---------------------------------------------------------------- */}
        <div>
          <h1 className="font-playfair text-h1 font-bold text-charbon">Nos lots du quotidien</h1>
          <p className="mt-2 font-inter text-base text-gris-chaud">
            Des lots composés avec soin, disponibles toute l&apos;année.
          </p>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* Lot flash (conditionnel)                                          */}
        {/* ---------------------------------------------------------------- */}
        {lotFlash && (
          <div className="rounded-card bg-charbon text-white overflow-hidden">
            <Link
              href={`/lot-flash/${lotFlash.slug}`}
              className="group flex items-stretch hover:opacity-95 transition-opacity"
            >
              <div className="relative w-36 sm:w-56 flex-none bg-charbon/50">
                {(lotFlash.images as ImageGalerie[] | null)?.[0]?.url ? (
                  <Image
                    src={(lotFlash.images as ImageGalerie[])[0].url}
                    alt={lotFlash.nom}
                    fill
                    className="object-cover opacity-80 group-hover:opacity-90 transition-opacity"
                    sizes="(max-width: 640px) 144px, 224px"
                  />
                ) : (
                  <div className="absolute inset-0 bg-white/5" />
                )}
              </div>
              <div className="flex-1 flex items-center gap-4 px-5 py-4">
                <div className="flex-1 space-y-1 min-w-0">
                  <span className="inline-flex px-2 py-0.5 bg-beige-dore text-charbon font-inter text-xs font-medium rounded-btn">
                    Offre limitée
                  </span>
                  <p className="font-playfair text-lg sm:text-xl font-bold text-white leading-snug">{lotFlash.nom}</p>
                  {lotFlash.phrase_accroche && (
                    <p className="font-inter text-sm text-white/60 line-clamp-2">{lotFlash.phrase_accroche}</p>
                  )}
                </div>
                <span className="flex-none inline-flex items-center justify-center px-5 py-2 rounded-btn border border-white/40 text-white font-inter text-sm font-medium hover:bg-white/10 transition-colors hidden sm:inline-flex">
                  Voir le lot
                </span>
              </div>
            </Link>
          </div>
        )}

        {/* ---------------------------------------------------------------- */}
        {/* Liste lots                                                        */}
        {/* ---------------------------------------------------------------- */}
        {lots.length === 0 ? (
          <p className="font-inter text-gris-chaud">
            Aucun lot pérenne disponible pour le moment.
          </p>
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {lots.map((lot) => {
              const imageUrl = (lot.images as ImageGalerie[] | null)?.[0]?.url
              return (
                <li key={lot.id}>
                  <Link
                    href={`/lot-perenne/${lot.slug}`}
                    className="group flex flex-col h-full bg-white rounded-card border border-beige-clair shadow-sm hover:shadow-md transition-shadow overflow-hidden"
                  >
                    {/* Image */}
                    <div className="relative aspect-[4/3] bg-blanc-casse overflow-hidden">
                      {imageUrl ? (
                        <Image
                          src={imageUrl}
                          alt={lot.nom}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-gris-chaud/30">
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      )}

                      {/* Stock */}
                      {!lot.en_stock && (
                        <span className="badge-rupture absolute top-2 left-2">
                          Rupture de stock
                        </span>
                      )}
                    </div>

                    {/* Contenu */}
                    <div className="p-4 space-y-1.5 flex-1 bg-charbon">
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
        )}

          </div>{/* fin contenu principal */}

          {/* Sidebar sticky — desktop */}
          <aside className="hidden lg:flex flex-col gap-3 w-44 shrink-0 sticky top-28">
            <p className="font-inter text-xs font-medium text-gris-chaud uppercase tracking-widest mb-1">
              Voir aussi
            </p>
            <Link
              href="/nos-produits"
              className="group flex items-center justify-between gap-2 bg-white border border-beige-clair rounded-card px-4 py-3.5 hover:border-beige-dore hover:shadow-sm transition-all"
            >
              <span className="font-inter text-sm font-medium text-charbon leading-snug">Nos produits</span>
              <span className="text-beige-dore group-hover:translate-x-0.5 transition-transform shrink-0">→</span>
            </Link>
            <Link
              href="/lots-saisons"
              className="group flex items-center justify-between gap-2 bg-white border border-beige-clair rounded-card px-4 py-3.5 hover:border-beige-dore hover:shadow-sm transition-all"
            >
              <span className="font-inter text-sm font-medium text-charbon leading-snug">Lots de saison</span>
              <span className="text-beige-dore group-hover:translate-x-0.5 transition-transform shrink-0">→</span>
            </Link>
          </aside>

        </div>
      </div>

      {/* Barre sticky bas — mobile */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-charbon px-4 py-3 flex gap-3">
        <Link
          href="/nos-produits"
          className="flex-1 flex items-center justify-center rounded-btn py-2.5 font-inter text-sm font-medium text-charbon bg-beige-dore hover:opacity-90 transition-opacity"
        >
          Nos produits
        </Link>
        <Link
          href="/lots-saisons"
          className="flex-1 flex items-center justify-center rounded-btn py-2.5 font-inter text-sm font-medium text-charbon bg-beige-dore hover:opacity-90 transition-opacity"
        >
          Lots de saison
        </Link>
      </div>

    </main>
  )
}

import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import type { ImageGalerie } from '@/types/database'

export const metadata: Metadata = {
  title: 'Nos produits — Maison Sabathé',
  description:
    'Découvrez toutes les catégories de produits de la boucherie artisanale Maison Sabathé à Ségoufielle.',
}

// ---------------------------------------------------------------------------
// Fetch helpers
// ---------------------------------------------------------------------------

async function getCategories() {
  const supabase = createClient()
  const { data } = await supabase
    .from('categories')
    .select('id, slug, nom, phrase_accroche, image')
    .eq('published', true)
    .is('deleted_at', null)
    .order('ordre', { ascending: true })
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

export default async function NosProduitsPage() {
  const [categories, lotFlash] = await Promise.all([
    getCategories(),
    getLotFlashActif(),
  ])

  return (
    <main className="bg-blanc-casse min-h-screen">
      <div className="page-container py-10 lg:py-14">
        <div className="flex gap-10 items-start">

          {/* ---------------------------------------------------------------- */}
          {/* Contenu principal                                                 */}
          {/* ---------------------------------------------------------------- */}
          <div className="flex-1 min-w-0 space-y-10 pb-24 lg:pb-0">

            {/* Titre */}
            <div>
              <h1 className="font-playfair text-h1 font-bold text-charbon">Nos produits</h1>
              <p className="mt-2 font-inter text-base text-gris-chaud">
                Sélection de viandes et spécialités de la Maison Sabathé.
              </p>
            </div>

            {/* Lot flash (conditionnel) */}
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

            {/* Liste catégories */}
            {categories.length === 0 ? (
              <p className="font-inter text-gris-chaud">
                Aucune catégorie disponible pour le moment.
              </p>
            ) : (
              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {categories.map((cat) => (
                  <li key={cat.id}>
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
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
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
            )}

          </div>

          {/* ---------------------------------------------------------------- */}
          {/* Sidebar sticky — desktop uniquement                              */}
          {/* ---------------------------------------------------------------- */}
          <aside className="hidden lg:flex flex-col gap-3 w-44 shrink-0 sticky top-28">
            <p className="font-inter text-xs font-medium text-gris-chaud uppercase tracking-widest mb-1">
              Nos lots
            </p>
            <Link
              href="/lots-perennes"
              className="group flex items-center justify-between gap-2 bg-white border border-beige-clair rounded-card px-4 py-3.5 hover:border-beige-dore hover:shadow-sm transition-all"
            >
              <span className="font-inter text-sm font-medium text-charbon leading-snug">
                Lots du quotidien
              </span>
              <span className="text-beige-dore group-hover:translate-x-0.5 transition-transform shrink-0">→</span>
            </Link>
            <Link
              href="/lots-saisons"
              className="group flex items-center justify-between gap-2 bg-white border border-beige-clair rounded-card px-4 py-3.5 hover:border-beige-dore hover:shadow-sm transition-all"
            >
              <span className="font-inter text-sm font-medium text-charbon leading-snug">
                Lots de saison
              </span>
              <span className="text-beige-dore group-hover:translate-x-0.5 transition-transform shrink-0">→</span>
            </Link>
          </aside>

        </div>
      </div>

      {/* -------------------------------------------------------------------- */}
      {/* Barre sticky bas — mobile uniquement                                 */}
      {/* -------------------------------------------------------------------- */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-charbon px-4 py-3 flex gap-3">
        <Link
          href="/lots-perennes"
          className="flex-1 flex items-center justify-center rounded-btn py-2.5 font-inter text-sm font-medium text-charbon bg-beige-dore hover:opacity-90 transition-opacity"
        >
          Lots du quotidien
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

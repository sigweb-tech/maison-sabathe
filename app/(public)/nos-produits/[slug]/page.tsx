import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import type { ImageGalerie } from '@/types/database'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type Props = { params: { slug: string } }

// ---------------------------------------------------------------------------
// Metadata
// ---------------------------------------------------------------------------

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const supabase = createClient()
  const { data } = await supabase
    .from('categories')
    .select('nom, phrase_accroche')
    .eq('slug', params.slug)
    .eq('published', true)
    .is('deleted_at', null)
    .single()

  if (!data) return {}

  return {
    title: `${data.nom} — Maison Sabathé`,
    description:
      data.phrase_accroche ||
      `Découvrez nos ${data.nom.toLowerCase()} chez Maison Sabathé, boucherie artisanale à Ségoufielle.`,
  }
}

// ---------------------------------------------------------------------------
// Fetch helpers
// ---------------------------------------------------------------------------

async function getCategorie(slug: string) {
  const supabase = createClient()
  const { data } = await supabase
    .from('categories')
    .select('id, nom, phrase_accroche')
    .eq('slug', slug)
    .eq('published', true)
    .is('deleted_at', null)
    .single()
  return data ?? null
}

async function getProduits(categorieId: string) {
  const supabase = createClient()
  const { data } = await supabase
    .from('produits')
    .select('id, slug, nom, image, en_stock')
    .eq('categorie_id', categorieId)
    .eq('published', true)
    .is('deleted_at', null)
    .order('ordre', { ascending: true })
    .order('id', { ascending: true })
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

export default async function CategorieProduitPage({ params }: Props) {
  const categorie = await getCategorie(params.slug)

  if (!categorie) notFound()

  const [produits, lotFlash] = await Promise.all([
    getProduits(categorie.id),
    getLotFlashActif(),
  ])

  return (
    <main className="bg-blanc-casse min-h-screen">
      <div className="page-container py-10 lg:py-14">
        <div className="flex gap-10 items-start">

          {/* Contenu principal */}
          <div className="flex-1 min-w-0 space-y-10 pb-24 lg:pb-0">

        {/* ---------------------------------------------------------------- */}
        {/* Lien retour                                                       */}
        {/* ---------------------------------------------------------------- */}
        <div>
          <Link
            href="/nos-produits"
            className="inline-flex items-center gap-1.5 font-inter text-sm text-gris-chaud hover:text-charbon transition-colors"
          >
            <ChevronLeft size={16} />
            Tous nos produits
          </Link>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* Titre                                                             */}
        {/* ---------------------------------------------------------------- */}
        <div>
          <h1 className="font-playfair text-h1 font-bold text-charbon">{categorie.nom}</h1>
          {categorie.phrase_accroche && (
            <p className="mt-2 font-inter text-base text-gris-chaud">{categorie.phrase_accroche}</p>
          )}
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
              {/* Image */}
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
              {/* Contenu */}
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
        {/* Liste produits                                                    */}
        {/* ---------------------------------------------------------------- */}
        {produits.length === 0 ? (
          <p className="font-inter text-gris-chaud">
            Aucun produit disponible dans cette catégorie pour le moment.
          </p>
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {produits.map((produit) => (
              <li key={produit.id}>
                <Link
                  href={`/produit/${produit.slug}`}
                  className="group flex flex-col h-full bg-white rounded-card border border-beige-clair shadow-sm hover:shadow-md transition-shadow overflow-hidden"
                >
                  {/* Image */}
                  <div className="relative aspect-square bg-blanc-casse overflow-hidden">
                    {produit.image ? (
                      <Image
                        src={produit.image}
                        alt={produit.nom}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-gris-chaud/30">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}

                    {/* Statut stock */}
                    {!produit.en_stock && (
                      <span className="badge-rupture absolute top-2 left-2">
                        Rupture de stock
                      </span>
                    )}
                  </div>

                  {/* Nom */}
                  <div className="p-4 flex-1 bg-charbon">
                    <p className="font-playfair text-base font-bold text-white leading-snug line-clamp-2">
                      {produit.nom}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}

          </div>{/* fin contenu principal */}

          {/* Sidebar sticky — desktop */}
          <aside className="hidden lg:flex flex-col gap-3 w-44 shrink-0 sticky top-28">
            <p className="font-inter text-xs font-medium text-gris-chaud uppercase tracking-widest mb-1">
              Nos lots
            </p>
            <Link
              href="/lots-perennes"
              className="group flex items-center justify-between gap-2 bg-white border border-beige-clair rounded-card px-4 py-3.5 hover:border-beige-dore hover:shadow-sm transition-all"
            >
              <span className="font-inter text-sm font-medium text-charbon leading-snug">Lots du quotidien</span>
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

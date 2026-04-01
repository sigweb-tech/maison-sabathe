import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { ChevronLeft, MapPin, CreditCard } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import type { Caracteristique, OptionProduit, TypePrix } from '@/types/database'
import { PurchasePanel } from './_purchase-panel'
import { ImageZoom } from './_image-zoom'

// ---------------------------------------------------------------------------
// Metadata
// ---------------------------------------------------------------------------

type Props = { params: { slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const supabase = createClient()
  const { data } = await supabase
    .from('produits')
    .select('nom, description, phrase_accroche')
    .eq('slug', params.slug)
    .eq('published', true)
    .is('deleted_at', null)
    .single()

  if (!data) return {}

  return {
    title: data.nom,
    description:
      data.phrase_accroche ||
      (data.description ? data.description.slice(0, 155) : null) ||
      `Découvrez ${data.nom} chez Maison Sabathé, boucherie artisanale à Ségoufielle.`,
  }
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function ProduitPage({ params }: Props) {
  const supabase = createClient()

  const { data: raw } = await supabase
    .from('produits')
    .select('*, categories(id, nom, slug)')
    .eq('slug', params.slug)
    .eq('published', true)
    .is('deleted_at', null)
    .single()

  if (!raw) notFound()

  const produit = raw as typeof raw & {
    categories: { id: string; nom: string; slug: string } | null
  }
  const categorie = produit.categories ?? null

  const caracteristiques: Caracteristique[] = Array.isArray(produit.caracteristiques)
    ? (produit.caracteristiques as Caracteristique[]).filter((c) => c?.label && c?.valeur)
    : []

  const informations: string[] = Array.isArray(produit.informations)
    ? (produit.informations as string[]).filter((s) => typeof s === 'string' && s.trim() !== '')
    : []

  const options: OptionProduit[] = Array.isArray(produit.options)
    ? (produit.options as OptionProduit[]).filter(
        (o) => o?.label && Array.isArray(o.sousOptions)
      )
    : []

  const hasSpecs =
    caracteristiques.length > 0 || informations.length > 0 || !!produit.description

  return (
    <main className="bg-blanc-casse min-h-screen pb-28 lg:pb-0">
      <div className="page-container py-8 lg:py-14">

        {/* ---------------------------------------------------------------- */}
        {/* Fil d'Ariane                                                     */}
        {/* ---------------------------------------------------------------- */}
        <div className="mb-6 lg:mb-8">
          {categorie ? (
            <Link
              href={`/nos-produits/${categorie.slug}`}
              className="inline-flex items-center gap-1.5 font-inter text-sm text-gris-chaud hover:text-charbon transition-colors"
            >
              <ChevronLeft size={16} />
              {categorie.nom}
            </Link>
          ) : (
            <Link
              href="/nos-produits"
              className="inline-flex items-center gap-1.5 font-inter text-sm text-gris-chaud hover:text-charbon transition-colors"
            >
              <ChevronLeft size={16} />
              Tous nos produits
            </Link>
          )}
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* Corps — 2 colonnes desktop                                       */}
        {/* ---------------------------------------------------------------- */}
        <div className="lg:grid lg:grid-cols-2 lg:gap-14 lg:items-start">

          {/* ============================================================= */}
          {/* Colonne gauche — Image + infos pratiques                       */}
          {/* ============================================================= */}
          <div className="mb-10 lg:mb-0 lg:sticky lg:top-24">

            {/* Image principale */}
            {produit.image ? (
              <ImageZoom src={produit.image} alt={produit.nom} enStock={produit.en_stock} />
            ) : (
              <div className="relative aspect-square w-full rounded-card overflow-hidden bg-white border border-beige-clair shadow-sm">
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-gris-chaud/30">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-16 h-16"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                {!produit.en_stock && (
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-btn bg-rouge-fond text-rouge-sobre font-inter text-xs font-medium">
                    Rupture de stock
                  </span>
                )}
              </div>
            )}

            {/* Infos pratiques — desktop uniquement */}
            <div className="hidden lg:grid grid-cols-2 gap-3 mt-5">
              <div className="flex items-start gap-2.5 bg-white rounded-card border border-beige-clair px-4 py-3">
                <MapPin size={15} className="text-beige-dore shrink-0 mt-0.5" />
                <div>
                  <p className="font-inter text-xs font-medium text-charbon">Retrait en boutique</p>
                  <p className="font-inter text-xs text-gris-chaud mt-0.5">Ségoufielle (32600)</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 bg-white rounded-card border border-beige-clair px-4 py-3">
                <CreditCard size={15} className="text-beige-dore shrink-0 mt-0.5" />
                <div>
                  <p className="font-inter text-xs font-medium text-charbon">Paiement en magasin</p>
                  <p className="font-inter text-xs text-gris-chaud mt-0.5">Au moment du retrait</p>
                </div>
              </div>
            </div>

          </div>

          {/* ============================================================= */}
          {/* Colonne droite — Conversion                                    */}
          {/* ============================================================= */}
          <div className="space-y-8">

            {/* Identité produit */}
            <div className="space-y-3">
              <h1 className="font-playfair text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-charbon leading-tight">
                {produit.nom}
              </h1>

              {produit.phrase_accroche && (
                <p className="font-playfair italic text-lg text-gris-chaud leading-relaxed">
                  {produit.phrase_accroche}
                </p>
              )}

              {produit.en_stock ? (
                <span className="inline-flex items-center gap-1.5 font-inter text-sm text-gris-chaud">
                  <span className="w-2 h-2 rounded-full bg-vert-sobre shrink-0" />
                  Disponible en boutique
                </span>
              ) : (
                <span className="inline-flex items-center px-2.5 py-1 rounded-btn bg-rouge-fond text-rouge-sobre font-inter text-xs font-medium">
                  Rupture de stock
                </span>
              )}
            </div>

            {/* Panneau achat */}
            <PurchasePanel
              id={produit.id}
              slug={params.slug}
              nom={produit.nom}
              image={produit.image}
              options={options}
              enStock={produit.en_stock}
              prixMin={produit.prix_min}
              prixMax={produit.prix_max}
              typePrix={produit.type_prix as TypePrix}
            />

            {/* Infos pratiques — mobile uniquement */}
            <div className="grid grid-cols-2 gap-3 lg:hidden">
              <div className="flex items-start gap-2.5 bg-white rounded-card border border-beige-clair px-4 py-3">
                <MapPin size={15} className="text-beige-dore shrink-0 mt-0.5" />
                <div>
                  <p className="font-inter text-xs font-medium text-charbon">Retrait en boutique</p>
                  <p className="font-inter text-xs text-gris-chaud mt-0.5">Ségoufielle (32600)</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 bg-white rounded-card border border-beige-clair px-4 py-3">
                <CreditCard size={15} className="text-beige-dore shrink-0 mt-0.5" />
                <div>
                  <p className="font-inter text-xs font-medium text-charbon">Paiement en magasin</p>
                  <p className="font-inter text-xs text-gris-chaud mt-0.5">Au moment du retrait</p>
                </div>
              </div>
            </div>

            {/* Specs */}
            {hasSpecs && (
              <div className="space-y-4 pt-6 border-t border-beige-clair">

                {caracteristiques.length > 0 && (
                  <div className="bg-white rounded-card border border-beige-clair overflow-hidden">
                    <div className="px-5 py-3.5 bg-charbon">
                      <h2 className="font-inter text-xs font-semibold text-white uppercase tracking-widest">
                        Caractéristiques
                      </h2>
                    </div>
                    <dl>
                      {caracteristiques.map((c, i) => (
                        <div
                          key={i}
                          className={[
                            'flex justify-between items-baseline gap-6 px-5 py-3',
                            i < caracteristiques.length - 1 ? 'border-b border-beige-clair' : '',
                          ].join(' ')}
                        >
                          <dt className="font-inter text-sm text-gris-chaud shrink-0">{c.label}</dt>
                          <dd className="font-inter text-sm font-semibold text-charbon text-right">
                            {c.valeur}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}

                {informations.length > 0 && (
                  <div className="bg-white rounded-card border border-beige-clair overflow-hidden">
                    <div className="px-5 py-3.5 bg-charbon">
                      <h2 className="font-inter text-xs font-semibold text-white uppercase tracking-widest">
                        Informations
                      </h2>
                    </div>
                    <ul className="px-5 py-4 space-y-2.5">
                      {informations.map((info, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-3 font-inter text-sm text-gris-chaud leading-relaxed"
                        >
                          <span className="mt-[7px] shrink-0 w-1.5 h-1.5 rounded-full bg-beige-dore" />
                          {info}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {produit.description && (
                  <div className="bg-white rounded-card border border-beige-clair overflow-hidden">
                    <div className="px-5 py-3.5 bg-charbon">
                      <h2 className="font-inter text-xs font-semibold text-white uppercase tracking-widest">
                        Description
                      </h2>
                    </div>
                    <p className="px-5 py-4 font-inter text-sm text-gris-chaud leading-relaxed whitespace-pre-line">
                      {produit.description}
                    </p>
                  </div>
                )}

              </div>
            )}

          </div>
        </div>
      </div>
    </main>
  )
}

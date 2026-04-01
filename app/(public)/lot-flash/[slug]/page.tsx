import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, MapPin, CreditCard } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import type { Caracteristique, OptionProduit, ImageGalerie } from '@/types/database'
import { GalerieLot } from './_galerie'
import { PurchasePanelLot } from './_purchase-panel'

type Props = { params: { slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const supabase = createClient()
  const { data } = await supabase
    .from('lots_flash')
    .select('nom, phrase_accroche, description')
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

export default async function LotFlashPage({ params }: Props) {
  const supabase = createClient()
  const now = new Date().toISOString()

  const { data: lot } = await supabase
    .from('lots_flash')
    .select('*')
    .eq('slug', params.slug)
    .eq('published', true)
    .is('deleted_at', null)
    .lte('date_publication', now)
    .gt('date_expiration', now)
    .single()

  if (!lot) notFound()

  const images: ImageGalerie[] = Array.isArray(lot.images)
    ? (lot.images as ImageGalerie[]).filter((img) => img?.url)
    : []

  const caracteristiques: Caracteristique[] = Array.isArray(lot.caracteristiques)
    ? (lot.caracteristiques as Caracteristique[]).filter((c) => c?.label && c?.valeur)
    : []

  const informations: string[] = Array.isArray(lot.informations)
    ? (lot.informations as string[]).filter((s) => typeof s === 'string' && s.trim() !== '')
    : []

  const options: OptionProduit[] = Array.isArray(lot.options)
    ? (lot.options as OptionProduit[]).filter((o) => o?.label && Array.isArray(o.sousOptions))
    : []

  const hasSpecs =
    caracteristiques.length > 0 ||
    !!lot.composition ||
    informations.length > 0 ||
    !!lot.description

  return (
    <main className="bg-blanc-casse min-h-screen pb-28 lg:pb-0">
      <div className="page-container py-8 lg:py-14">

        {/* Fil d'Ariane */}
        <div className="mb-6 lg:mb-8">
          <Link
            href="/nos-produits"
            className="inline-flex items-center gap-1.5 font-inter text-sm text-gris-chaud hover:text-charbon transition-colors"
          >
            <ChevronLeft size={16} />
            Nos produits
          </Link>
        </div>

        <div className="lg:grid lg:grid-cols-2 lg:gap-14 lg:items-start">

          {/* Colonne gauche — Galerie */}
          <div className="mb-10 lg:mb-0 lg:sticky lg:top-24">
            <GalerieLot images={images} nom={lot.nom} />

            {/* Infos pratiques — desktop */}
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

          {/* Colonne droite — Conversion */}
          <div className="space-y-8">

            {/* Identité */}
            <div className="space-y-3">
              <span className="inline-flex items-center px-2.5 py-1 rounded-btn bg-beige-dore/20 text-charbon font-inter text-xs font-medium">
                Offre limitée
              </span>
              <h1 className="font-playfair text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-charbon leading-tight">
                {lot.nom}
              </h1>
              {lot.phrase_accroche && (
                <p className="font-playfair italic text-lg text-gris-chaud leading-relaxed">
                  {lot.phrase_accroche}
                </p>
              )}
              {lot.en_stock ? (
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
            <PurchasePanelLot
              id={lot.id}
              slug={params.slug}
              nom={lot.nom}
              image={images[0]?.url ?? null}
              options={options}
              enStock={lot.en_stock}
              prixMin={lot.prix_min}
              prixMax={lot.prix_max}
            />

            {/* Infos pratiques — mobile */}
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
                      <h2 className="font-inter text-xs font-semibold text-white uppercase tracking-widest">Caractéristiques</h2>
                    </div>
                    <dl>
                      {caracteristiques.map((c, i) => (
                        <div key={i} className={['flex justify-between items-baseline gap-6 px-5 py-3', i < caracteristiques.length - 1 ? 'border-b border-beige-clair' : ''].join(' ')}>
                          <dt className="font-inter text-sm text-gris-chaud shrink-0">{c.label}</dt>
                          <dd className="font-inter text-sm font-semibold text-charbon text-right">{c.valeur}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}

                {lot.composition && (
                  <div className="bg-white rounded-card border border-beige-clair overflow-hidden">
                    <div className="px-5 py-3.5 bg-charbon">
                      <h2 className="font-inter text-xs font-semibold text-white uppercase tracking-widest">Composition</h2>
                    </div>
                    <p className="px-5 py-4 font-inter text-sm text-gris-chaud leading-relaxed whitespace-pre-line">
                      {lot.composition}
                    </p>
                  </div>
                )}

                {informations.length > 0 && (
                  <div className="bg-white rounded-card border border-beige-clair overflow-hidden">
                    <div className="px-5 py-3.5 bg-charbon">
                      <h2 className="font-inter text-xs font-semibold text-white uppercase tracking-widest">Informations</h2>
                    </div>
                    <ul className="px-5 py-4 space-y-2.5">
                      {informations.map((info, i) => (
                        <li key={i} className="flex items-start gap-3 font-inter text-sm text-gris-chaud leading-relaxed">
                          <span className="mt-[7px] shrink-0 w-1.5 h-1.5 rounded-full bg-beige-dore" />
                          {info}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {lot.description && (
                  <div className="bg-white rounded-card border border-beige-clair overflow-hidden">
                    <div className="px-5 py-3.5 bg-charbon">
                      <h2 className="font-inter text-xs font-semibold text-white uppercase tracking-widest">Description</h2>
                    </div>
                    <p className="px-5 py-4 font-inter text-sm text-gris-chaud leading-relaxed whitespace-pre-line">
                      {lot.description}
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

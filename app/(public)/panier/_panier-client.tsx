'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ShoppingCart, Trash2, AlertTriangle } from 'lucide-react'
import { cléItem, removeFromPanier, updateQuantite, savePanier } from '@/lib/panier'
import type { ItemPanier } from '@/lib/panier'

function fmt(v: number): string {
  return v.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '\u00a0€'
}

function prixLigne(item: ItemPanier): string {
  if (item.prixMin == null) return 'Prix en boutique'
  if (item.prixMax != null && item.prixMax !== item.prixMin) {
    return `De ${fmt(item.prixMin * item.quantite)} à ${fmt(item.prixMax * item.quantite)}`
  }
  return fmt(item.prixMin * item.quantite)
}

function totalMin(items: ItemPanier[]): number {
  return items.reduce((sum, item) => sum + (item.prixMin ?? 0) * item.quantite, 0)
}

function totalMax(items: ItemPanier[]): number {
  return items.reduce((sum, item) => {
    const prix = item.prixMax != null ? item.prixMax : (item.prixMin ?? 0)
    return sum + prix * item.quantite
  }, 0)
}

interface Props {
  itemsInitiaux: ItemPanier[]
  nomsSupprimes: string[]
  texteImportant: string | null
}

export function PanierClient({ itemsInitiaux, nomsSupprimes, texteImportant }: Props) {
  const [items, setItems] = useState<ItemPanier[]>(itemsInitiaux)

  // Synchronise le cookie avec la version validée par le serveur (items invalides retirés)
  useEffect(() => {
    if (nomsSupprimes.length > 0) {
      savePanier(itemsInitiaux)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const handleQuantite = useCallback((item: ItemPanier, delta: number) => {
    const newQty = item.quantite + delta
    if (newQty < 1) return
    const cle = cléItem(item)
    setItems((prev) =>
      prev.map((i) => (cléItem(i) === cle ? { ...i, quantite: newQty } : i))
    )
    updateQuantite(item.id, item.options, newQty)
  }, [])

  const handleRemove = useCallback((item: ItemPanier) => {
    const cle = cléItem(item)
    setItems((prev) => prev.filter((i) => cléItem(i) !== cle))
    removeFromPanier(item.id, item.options)
  }, [])

  const isEmpty = items.length === 0
  const nbArticles = items.reduce((s, i) => s + i.quantite, 0)
  const min = totalMin(items)
  const max = totalMax(items)
  const totalAffiche =
    min === max ? fmt(min) : `De ${fmt(min)} à ${fmt(max)}`

  return (
    <main className="bg-blanc-casse min-h-screen">
      <div className="container py-8 lg:py-12 max-w-3xl mx-auto">

        <h1 className="font-playfair text-h2 font-bold text-charbon mb-8">
          Mon panier
        </h1>

        {/* Articles supprimés lors de la validation stock */}
        {nomsSupprimes.length > 0 && (
          <div className="mb-6 p-4 rounded-card bg-rouge-fond border border-rouge-sobre/20 flex items-start gap-3">
            <AlertTriangle size={18} className="text-rouge-sobre shrink-0 mt-0.5" />
            <p className="font-inter text-sm text-rouge-sobre">
              {nomsSupprimes.length === 1
                ? `L'article "${nomsSupprimes[0]}" n'est plus disponible et a été retiré de votre panier.`
                : `Les articles suivants ne sont plus disponibles et ont été retirés de votre panier\u00a0: ${nomsSupprimes.join(', ')}.`}
            </p>
          </div>
        )}

        {isEmpty ? (
          /* ---------------------------------------------------------------- */
          /* Panier vide                                                       */
          /* ---------------------------------------------------------------- */
          <div className="text-center py-20 space-y-5">
            <ShoppingCart size={48} className="text-beige-clair mx-auto" />
            <p className="font-playfair text-xl text-gris-chaud">
              Votre panier est vide
            </p>
            <p className="font-inter text-sm text-gris-chaud">
              Découvrez notre sélection de produits artisanaux.
            </p>
            <Link
              href="/nos-produits"
              className="inline-flex items-center px-6 py-3 rounded-btn bg-beige-dore hover:bg-beige-dore-hover text-charbon font-inter text-sm font-medium transition-colors"
            >
              Découvrir nos produits
            </Link>
          </div>
        ) : (
          /* ---------------------------------------------------------------- */
          /* Panier avec articles                                              */
          /* ---------------------------------------------------------------- */
          <div className="space-y-5">

            {/* Liste des articles */}
            <div className="bg-white rounded-card border border-beige-clair divide-y divide-beige-clair">
              {items.map((item) => (
                <div
                  key={cléItem(item)}
                  className="p-4 flex gap-4 items-start"
                >
                  {/* Image */}
                  <div className="relative w-20 h-20 shrink-0 rounded-card overflow-hidden bg-blanc-casse border border-beige-clair">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.nom}
                        fill
                        className="object-cover"
                        sizes="80px"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <ShoppingCart size={20} className="text-beige-clair" />
                      </div>
                    )}
                  </div>

                  {/* Détails */}
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/${item.type === 'produit' ? 'produit' : item.type}/${item.slug}`}
                      className="font-inter text-sm font-medium text-charbon hover:text-beige-dore transition-colors line-clamp-2"
                    >
                      {item.nom}
                    </Link>

                    {/* Options */}
                    {Object.keys(item.options).length > 0 && (
                      <p className="font-inter text-xs text-gris-chaud mt-0.5">
                        {Object.entries(item.options)
                          .map(([k, v]) => `${k}\u00a0: ${v}`)
                          .join(' · ')}
                      </p>
                    )}

                    {/* Quantité */}
                    <div className="mt-3 inline-flex items-center border border-beige-clair rounded-btn overflow-hidden">
                      <button
                        type="button"
                        onClick={() => handleQuantite(item, -1)}
                        disabled={item.quantite <= 1}
                        className="w-8 h-8 flex items-center justify-center font-inter text-sm text-gris-chaud hover:bg-blanc-casse disabled:opacity-40 transition-colors"
                        aria-label="Diminuer la quantité"
                      >
                        −
                      </button>
                      <span className="w-8 text-center font-inter text-sm font-medium text-charbon select-none">
                        {item.quantite}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleQuantite(item, 1)}
                        className="w-8 h-8 flex items-center justify-center font-inter text-sm text-gris-chaud hover:bg-blanc-casse transition-colors"
                        aria-label="Augmenter la quantité"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Prix + suppression */}
                  <div className="flex flex-col items-end gap-3 shrink-0">
                    <p className="font-inter text-sm font-medium text-charbon tabular-nums whitespace-nowrap">
                      {prixLigne(item)}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleRemove(item)}
                      className="p-1 text-gris-chaud hover:text-rouge-sobre transition-colors"
                      aria-label={`Retirer ${item.nom} du panier`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Récapitulatif */}
            <div className="bg-white rounded-card border border-beige-clair p-4 space-y-2">
              <div className="flex justify-between items-baseline">
                <span className="font-inter text-sm text-gris-chaud">
                  Sous-total ({nbArticles} article{nbArticles > 1 ? 's' : ''})
                </span>
                <span className="font-inter text-base font-semibold text-charbon tabular-nums">
                  {totalAffiche}
                </span>
              </div>
              <p className="font-inter text-xs text-gris-chaud italic">
                Prix indicatif — le prix définitif est communiqué au retrait en boutique.
              </p>
            </div>

            {/* Texte important paramétré en admin */}
            {texteImportant && (
              <div className="bg-beige-clair/40 border border-beige-clair rounded-card p-4">
                <p className="font-inter text-sm text-charbon leading-relaxed">
                  {texteImportant}
                </p>
              </div>
            )}

            {/* CTA */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <Link
                href="/nos-produits"
                className="flex-1 inline-flex items-center justify-center px-6 py-3 rounded-btn border border-beige-clair font-inter text-sm font-medium text-gris-chaud hover:border-charbon hover:text-charbon transition-colors"
              >
                Continuer mes achats
              </Link>
              <Link
                href="/commander"
                className="flex-1 inline-flex items-center justify-center px-6 py-3 rounded-btn bg-beige-dore hover:bg-beige-dore-hover text-charbon font-inter text-sm font-semibold transition-colors"
              >
                Valider la commande
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}

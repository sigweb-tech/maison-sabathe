'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ShoppingCart, Check } from 'lucide-react'
import { addToPanier } from '@/lib/panier'
import type { OptionProduit } from '@/types/database'

type Props = {
  id: string
  slug: string
  nom: string
  image: string | null
  options: OptionProduit[]
  enStock: boolean
  prixMin: number | null
  prixMax: number | null
}

function fmt(v: number): string {
  return v.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '\u00a0€'
}

function formatPrixLot(prixMin: number | null, prixMax: number | null): string {
  if (prixMin == null) return ''
  if (prixMax != null && prixMax !== prixMin) return `De ${fmt(prixMin)} à ${fmt(prixMax)}`
  return fmt(prixMin)
}

export function PurchasePanelLot({ id, slug, nom, image, options, enStock, prixMin, prixMax }: Props) {
  const [selections, setSelections] = useState<Record<string, string>>({})
  const [quantity, setQuantity] = useState(1)
  const [ajouté, setAjouté] = useState(false)

  const isFixe = prixMax == null || prixMax === prixMin
  let prixDisplay: string
  if (isFixe && prixMin != null) {
    prixDisplay = quantity > 1
      ? `${fmt(prixMin)} × ${quantity} = ${fmt(prixMin * quantity)}`
      : fmt(prixMin)
  } else {
    prixDisplay = formatPrixLot(prixMin, prixMax)
  }

  const handleAjouterAuPanier = () => {
    addToPanier(
      { id, type: 'lot-perenne', nom, slug, image, prixMin, prixMax, options: { ...selections } },
      quantity
    )
    setAjouté(true)
  }

  return (
    <>
      <div className="space-y-6">

        {/* Prix */}
        {prixDisplay && (
          <p className="font-playfair text-4xl font-bold text-charbon tabular-nums">
            {prixDisplay}
          </p>
        )}

        {/* Options */}
        {options.map((option) => (
          <fieldset key={option.label}>
            <legend className="font-inter text-sm font-medium text-gris-chaud mb-2.5">{option.label}</legend>
            <div className="flex flex-wrap gap-2">
              {option.sousOptions.map((so) => {
                const selected = selections[option.label] === so.label
                return (
                  <button
                    key={so.label}
                    type="button"
                    onClick={() => { setSelections((prev) => ({ ...prev, [option.label]: so.label })); setAjouté(false) }}
                    className={['px-4 py-2 rounded-btn border font-inter text-sm font-medium transition-colors', selected ? 'border-charbon bg-charbon text-white' : 'border-beige-clair bg-white text-charbon hover:border-charbon'].join(' ')}
                  >
                    {so.label}
                  </button>
                )
              })}
            </div>
          </fieldset>
        ))}

        {/* Quantité */}
        <div className="hidden items-center gap-4">
          <span className="font-inter text-sm font-medium text-gris-chaud">Quantité</span>
          <div className="inline-flex items-center border border-beige-clair rounded-btn overflow-hidden">
            <button type="button" onClick={() => { setQuantity((q) => Math.max(1, q - 1)); setAjouté(false) }} className="w-11 h-11 flex items-center justify-center font-inter text-lg text-gris-chaud hover:bg-blanc-casse transition-colors" aria-label="Diminuer la quantité">−</button>
            <span className="w-11 text-center font-inter text-sm font-medium text-charbon select-none">{quantity}</span>
            <button type="button" onClick={() => { setQuantity((q) => q + 1); setAjouté(false) }} className="w-11 h-11 flex items-center justify-center font-inter text-lg text-gris-chaud hover:bg-blanc-casse transition-colors" aria-label="Augmenter la quantité">+</button>
          </div>
        </div>

        {/* CTA desktop */}
        <div className="hidden lg:block space-y-3">
          <div className="flex items-center gap-3">
            <div className="inline-flex items-center bg-charbon rounded-btn overflow-hidden shrink-0">
              <button type="button" onClick={() => { setQuantity((q) => Math.max(1, q - 1)); setAjouté(false) }} className="w-10 h-10 flex items-center justify-center font-inter text-base text-white/70 hover:text-white transition-colors" aria-label="Diminuer la quantité">−</button>
              <span className="w-8 text-center font-inter text-sm font-medium text-white select-none">{quantity}</span>
              <button type="button" onClick={() => { setQuantity((q) => q + 1); setAjouté(false) }} className="w-10 h-10 flex items-center justify-center font-inter text-base text-white/70 hover:text-white transition-colors" aria-label="Augmenter la quantité">+</button>
            </div>
            <button
              type="button"
              disabled={!enStock}
              onClick={enStock ? handleAjouterAuPanier : undefined}
              className={['flex-1 flex items-center justify-center gap-2 py-3 rounded-btn font-inter text-sm font-medium transition-colors', enStock ? ajouté ? 'bg-vert-sobre/10 border border-vert-sobre text-vert-sobre cursor-pointer' : 'bg-beige-dore hover:bg-beige-dore-hover text-charbon cursor-pointer' : 'bg-beige-clair text-gris-chaud cursor-not-allowed'].join(' ')}
            >
              {enStock ? ajouté ? <><Check size={16} />Ajouté au panier</> : <><ShoppingCart size={16} />Ajouter au panier</> : 'Rupture de stock'}
            </button>
          </div>
          {ajouté && (
            <Link href="/panier" className="block text-center font-inter text-sm text-charbon hover:text-beige-dore underline underline-offset-2 transition-colors">
              Voir le panier →
            </Link>
          )}
        </div>

      </div>

      {/* Barre CTA fixe mobile */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-charbon px-4 py-3 flex items-center gap-3">
        <div className="inline-flex items-center border border-white/20 rounded-btn overflow-hidden shrink-0">
          <button type="button" onClick={() => { setQuantity((q) => Math.max(1, q - 1)); setAjouté(false) }} className="w-10 h-10 flex items-center justify-center font-inter text-base text-white/70 hover:text-white transition-colors" aria-label="Diminuer la quantité">−</button>
          <span className="w-8 text-center font-inter text-sm font-medium text-white select-none">{quantity}</span>
          <button type="button" onClick={() => { setQuantity((q) => q + 1); setAjouté(false) }} className="w-10 h-10 flex items-center justify-center font-inter text-base text-white/70 hover:text-white transition-colors" aria-label="Augmenter la quantité">+</button>
        </div>
        {ajouté ? (
          <Link href="/panier" className="flex-1 flex items-center justify-center gap-2 py-3 rounded-btn bg-vert-sobre/20 border border-vert-sobre text-white font-inter text-sm font-medium">
            <Check size={16} />Voir le panier
          </Link>
        ) : (
          <button type="button" disabled={!enStock} onClick={enStock ? handleAjouterAuPanier : undefined} className={['flex-1 flex items-center justify-center gap-2 py-3 rounded-btn font-inter text-sm font-medium transition-colors', enStock ? 'bg-beige-dore hover:bg-beige-dore-hover text-charbon cursor-pointer' : 'bg-white/10 text-white/40 cursor-not-allowed'].join(' ')}>
            {enStock ? <><ShoppingCart size={16} />Ajouter au panier</> : 'Rupture de stock'}
          </button>
        )}
      </div>
    </>
  )
}

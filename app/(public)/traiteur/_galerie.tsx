'use client'

import { useState } from 'react'
import Image from 'next/image'
import { X } from 'lucide-react'

type ProduitTraiteur = {
  id: string
  titre: string
  prix: string | null
  image: string | null
}

export function GalerieTraiteur({ produits }: { produits: ProduitTraiteur[] }) {
  const [lightbox, setLightbox] = useState<ProduitTraiteur | null>(null)

  return (
    <>
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {produits.map((produit) => (
          <li key={produit.id}>
            <button
              type="button"
              onClick={() => setLightbox(produit)}
              className="group w-full text-left bg-white rounded-card border border-beige-clair shadow-sm hover:shadow-md transition-shadow overflow-hidden"
              aria-label={`Voir ${produit.titre} en grand`}
            >
              {/* Image */}
              <div className="relative aspect-[4/3] bg-blanc-casse overflow-hidden">
                {produit.image ? (
                  <Image
                    src={produit.image}
                    alt={produit.titre}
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
              </div>
              {/* Infos */}
              <div className="p-4 space-y-0.5">
                <p className="font-playfair text-base font-bold text-charbon leading-snug">
                  {produit.titre}
                </p>
                {produit.prix && (
                  <p className="font-inter text-sm font-medium text-beige-dore">
                    {produit.prix}
                  </p>
                )}
              </div>
            </button>
          </li>
        ))}
      </ul>

      {/* Lightbox */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.titre}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative bg-white rounded-card overflow-hidden max-w-2xl w-full shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              className="absolute top-3 right-3 z-10 p-1.5 bg-white/90 hover:bg-white rounded-full text-charbon transition-colors"
              aria-label="Fermer"
            >
              <X size={18} />
            </button>
            {lightbox.image && (
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src={lightbox.image}
                  alt={lightbox.titre}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 672px"
                />
              </div>
            )}
            <div className="p-5 space-y-0.5">
              <p className="font-playfair text-xl font-bold text-charbon">{lightbox.titre}</p>
              {lightbox.prix && (
                <p className="font-inter text-sm font-medium text-beige-dore">{lightbox.prix}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

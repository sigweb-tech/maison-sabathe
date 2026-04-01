'use client'

import { useState } from 'react'
import Image from 'next/image'
import { X } from 'lucide-react'
import type { ImageGalerie } from '@/types/database'

export function GalerieSuggestions({ images, titre }: { images: ImageGalerie[]; titre: string }) {
  const [selected, setSelected] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  const principale = images[selected]

  if (images.length === 0) return null

  return (
    <>
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="group relative w-full aspect-[4/3] rounded-card overflow-hidden bg-beige-clair border border-beige-clair shadow-sm cursor-zoom-in"
          aria-label="Agrandir l'image"
        >
          {principale?.url && (
            <Image
              src={principale.url}
              alt={principale.legende || titre}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 1024px) 100vw, 60vw"
              priority
            />
          )}
        </button>

        {principale?.legende && (
          <p className="font-inter text-xs text-gris-chaud text-center italic">
            {principale.legende}
          </p>
        )}

        {images.length > 1 && (
          <div className="flex gap-2 flex-wrap justify-center">
            {images.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setSelected(i)}
                className={[
                  'relative w-16 h-16 rounded-md overflow-hidden border-2 transition-colors shrink-0',
                  i === selected ? 'border-charbon' : 'border-beige-clair hover:border-gris-chaud',
                ].join(' ')}
                aria-label={img.legende || `Image ${i + 1}`}
              >
                {img.url && (
                  <Image src={img.url} alt={img.legende || `Image ${i + 1}`} fill className="object-cover" sizes="64px" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {lightboxOpen && principale?.url && (
        <div
          role="dialog" aria-modal="true" aria-label={principale.legende || titre}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-w-3xl w-full rounded-card overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button" onClick={() => setLightboxOpen(false)}
              className="absolute top-3 right-3 z-10 p-1.5 bg-white/90 hover:bg-white rounded-full text-charbon"
              aria-label="Fermer"
            >
              <X size={18} />
            </button>
            <div className="relative aspect-[4/3] w-full bg-white">
              <Image
                src={principale.url} alt={principale.legende || titre} fill
                className="object-contain" sizes="(max-width: 768px) 100vw, 768px"
              />
            </div>
            {principale.legende && (
              <p className="bg-white px-5 py-3 font-inter text-sm text-gris-chaud">
                {principale.legende}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  )
}

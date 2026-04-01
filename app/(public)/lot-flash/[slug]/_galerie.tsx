'use client'

import { useState, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import type { ImageGalerie } from '@/types/database'

export function GalerieLot({ images, nom }: { images: ImageGalerie[]; nom: string }) {
  const [selected, setSelected] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)

  const principale = images[selected]
  const total = images.length

  const openLightbox = (index: number) => {
    if (window.innerWidth < 1024) return
    setLightboxIndex(index)
    setLightboxOpen(true)
  }

  const closeLightbox = useCallback(() => setLightboxOpen(false), [])

  const prev = useCallback(() => {
    setLightboxIndex((i) => (i - 1 + total) % total)
  }, [total])

  const next = useCallback(() => {
    setLightboxIndex((i) => (i + 1) % total)
  }, [total])

  useEffect(() => {
    if (!lightboxOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox()
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [lightboxOpen, closeLightbox, prev, next])

  return (
    <>
      <div className="space-y-3">
        {/* Image principale */}
        <button
          type="button"
          onClick={() => openLightbox(selected)}
          className="group relative w-full aspect-square rounded-card overflow-hidden bg-white border border-beige-clair shadow-sm lg:cursor-zoom-in"
          aria-label="Agrandir l'image"
        >
          {principale?.url ? (
            <Image
              src={principale.url}
              alt={principale.legende || nom}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-14 h-14 opacity-20 text-gris-chaud" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}
        </button>

        {/* Miniatures */}
        {total > 1 && (
          <div className="flex gap-2 flex-wrap">
            {images.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setSelected(i)}
                className={[
                  'relative w-16 h-16 rounded-md overflow-hidden border-2 transition-colors shrink-0',
                  i === selected ? 'border-charbon' : 'border-beige-clair hover:border-gris-chaud',
                ].join(' ')}
                aria-label={`Image ${i + 1}`}
              >
                {img.url && (
                  <Image src={img.url} alt={img.legende || `Image ${i + 1}`} fill className="object-cover" sizes="64px" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox — portal desktop */}
      {lightboxOpen && images[lightboxIndex]?.url && createPortal(
        <div
          className="fixed inset-0 z-[999] flex items-center justify-center bg-charbon/90 backdrop-blur-sm p-10"
          onClick={closeLightbox}
        >
          {/* Image + contrôles */}
          <div
            className="relative w-full max-w-3xl aspect-square rounded-card overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={images[lightboxIndex].url}
              alt={images[lightboxIndex].legende || nom}
              fill
              className="object-cover"
              sizes="768px"
            />

            {/* Fermer */}
            <button
              type="button"
              onClick={closeLightbox}
              className="absolute top-3 right-3 w-9 h-9 flex items-center justify-center rounded-full bg-charbon/60 hover:bg-charbon/90 text-white transition-colors"
              aria-label="Fermer"
            >
              <X size={18} />
            </button>

            {/* Précédent */}
            {total > 1 && (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); prev() }}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-full bg-charbon/60 hover:bg-charbon/90 text-white transition-colors"
                aria-label="Image précédente"
              >
                <ChevronLeft size={18} />
              </button>
            )}

            {/* Suivant */}
            {total > 1 && (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); next() }}
                className="absolute right-12 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-full bg-charbon/60 hover:bg-charbon/90 text-white transition-colors"
                aria-label="Image suivante"
              >
                <ChevronRight size={18} />
              </button>
            )}
          </div>

          {/* Indicateur */}
          {total > 1 && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
              {images.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setLightboxIndex(i) }}
                  className={[
                    'w-2 h-2 rounded-full transition-colors',
                    i === lightboxIndex ? 'bg-white' : 'bg-white/40 hover:bg-white/70',
                  ].join(' ')}
                  aria-label={`Aller à l'image ${i + 1}`}
                />
              ))}
            </div>
          )}
        </div>,
        document.body
      )}
    </>
  )
}

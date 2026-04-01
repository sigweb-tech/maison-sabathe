'use client'

import { useState, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import { X } from 'lucide-react'

type Props = {
  src: string
  alt: string
  enStock: boolean
}

export function ImageZoom({ src, alt, enStock }: Props) {
  const [open, setOpen] = useState(false)

  const close = useCallback(() => setOpen(false), [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, close])

  return (
    <>
      {/* Image cliquable */}
      <button
        type="button"
        onClick={() => { if (window.innerWidth >= 1024) setOpen(true) }}
        className="relative aspect-square w-full rounded-card overflow-hidden bg-white border border-beige-clair shadow-sm lg:cursor-zoom-in group"
        aria-label="Agrandir l'image"
      >
        <Image
          src={src}
          alt={alt}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 1024px) 100vw, 50vw"
          priority
        />
        {!enStock && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-btn bg-rouge-fond text-rouge-sobre font-inter text-xs font-medium">
            Rupture de stock
          </span>
        )}
      </button>

      {/* Lightbox — rendue dans le body via portal */}
      {open && createPortal(
        <div
          className="fixed inset-0 z-[999] flex items-center justify-center bg-charbon/90 backdrop-blur-sm p-10"
          onClick={close}
        >
          <div
            className="relative w-full max-w-3xl aspect-square rounded-card overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={src}
              alt={alt}
              fill
              className="object-cover"
              sizes="768px"
              priority
            />
            <button
              type="button"
              onClick={close}
              className="absolute top-3 right-3 w-9 h-9 flex items-center justify-center rounded-full bg-charbon/60 hover:bg-charbon/90 text-white transition-colors"
              aria-label="Fermer"
            >
              <X size={18} />
            </button>
          </div>
        </div>,
        document.body
      )}
    </>
  )
}

'use client'

import Image from 'next/image'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useFormState, useFormStatus } from 'react-dom'
import type { ImageGalerie } from '@/types/database'
import type { ImageActionState } from './actions'
import { addImageLotPerenne, removeImageLotPerenne, updateLegendeImage } from './actions'

// ---------------------------------------------------------------------------
// Bouton submit interne
// ---------------------------------------------------------------------------

function SubmitButton({ label, className }: { label: string; className?: string }) {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? '…' : label}
    </button>
  )
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

type Props = {
  lotId: string
  images: ImageGalerie[] | null
}

// ---------------------------------------------------------------------------
// Composant
// ---------------------------------------------------------------------------

export function ImageGallery({ lotId, images }: Props) {
  const router = useRouter()
  const addAction = addImageLotPerenne.bind(null, lotId)
  const [addState, addFormAction] = useFormState<ImageActionState, FormData>(addAction, {})

  useEffect(() => {
    if (addState.success) router.refresh()
  }, [addState.success, router])

  const list = images ?? []

  return (
    <fieldset className="space-y-4">
      <legend className="block text-sm font-medium font-inter text-charbon mb-1">
        Images
        <span className="ml-2 text-xs font-normal text-gris-chaud">
          {list.length} image{list.length !== 1 ? 's' : ''}
        </span>
      </legend>

      {/* ---------------------------------------------------------------- */}
      {/* Grille des images existantes */}
      {/* ---------------------------------------------------------------- */}
      {list.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {list.map((img) => {
            const removeAction = removeImageLotPerenne.bind(null, lotId)
            const legendeAction = updateLegendeImage.bind(null, lotId)

            return (
              <div
                key={img.url}
                className="border border-beige-clair rounded-card overflow-hidden bg-blanc-casse"
              >
                {/* Miniature */}
                <div className="relative aspect-square w-full">
                  <Image
                    src={img.url}
                    alt={img.legende || 'Image du lot'}
                    fill
                    sizes="(max-width: 640px) 50vw, 33vw"
                    className="object-cover"
                  />
                </div>

                {/* Légende */}
                <form action={legendeAction} className="p-2 space-y-1.5">
                  <input type="hidden" name="imageUrl" value={img.url} />
                  <input
                    type="text"
                    name="legende"
                    defaultValue={img.legende}
                    placeholder="Légende (facultatif)"
                    className="w-full px-2 py-1 text-xs font-inter text-charbon bg-white border border-beige-clair rounded-btn focus:outline-none focus:ring-1 focus:ring-beige-dore"
                  />
                  <SubmitButton
                    label="Enregistrer"
                    className="text-xs font-inter text-gris-chaud hover:text-charbon transition-colors"
                  />
                </form>

                {/* Suppression */}
                <form action={removeAction} className="px-2 pb-2">
                  <input type="hidden" name="imageUrl" value={img.url} />
                  <SubmitButton
                    label="Supprimer"
                    className="text-xs font-inter text-rouge-sobre hover:opacity-70 transition-opacity"
                  />
                </form>
              </div>
            )
          })}
        </div>
      )}

      {/* ---------------------------------------------------------------- */}
      {/* Ajouter une image */}
      {/* ---------------------------------------------------------------- */}
      <div className="border border-dashed border-beige-clair rounded-card p-4 space-y-3">
        <p className="text-xs font-inter text-gris-chaud font-medium">Ajouter une image</p>
        <form action={addFormAction} encType="multipart/form-data" className="space-y-3">
          <div className="space-y-1">
            <input
              type="file"
              name="image"
              accept="image/jpeg,image/png,image/webp"
              required
              className="text-sm font-inter text-charbon file:mr-3 file:py-1.5 file:px-3 file:rounded-btn file:border file:border-beige-clair file:text-xs file:font-inter file:text-charbon file:bg-white hover:file:bg-blanc-casse"
            />
            <p className="text-xs font-inter text-gris-chaud">JPG, PNG ou WebP — max 5 Mo</p>
          </div>
          <div>
            <input
              type="text"
              name="legende"
              placeholder="Légende (facultatif)"
              className="w-full px-3 py-2 text-sm font-inter text-charbon bg-white border border-beige-clair rounded-btn focus:outline-none focus:ring-2 focus:ring-beige-dore focus:border-transparent"
            />
          </div>
          {addState.error && (
            <p className="text-xs text-rouge-sobre">{addState.error}</p>
          )}
          <SubmitButton
            label="Ajouter"
            className="btn-secondary text-sm"
          />
        </form>
      </div>
    </fieldset>
  )
}

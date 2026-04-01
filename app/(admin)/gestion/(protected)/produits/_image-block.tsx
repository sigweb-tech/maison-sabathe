'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import Image from 'next/image'
import { deleteImageProduit } from './actions'

type Props = {
  produitId: string
  currentUrl: string | null
}

export function ImageBlock({ produitId, currentUrl }: Props) {
  const [preview, setPreview] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const inputRef = useRef<HTMLInputElement>(null)

  const handleDelete = () => {
    if (
      !confirm(
        "Supprimer l'image ?\n\nAttention : les modifications non sauvegardées du formulaire seront perdues."
      )
    )
      return
    startTransition(() => {
      deleteImageProduit(produitId)
    })
  }

  // Libérer le blob URL à chaque changement ou démontage
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (preview) URL.revokeObjectURL(preview)
    setPreview(file ? URL.createObjectURL(file) : null)
  }

  const displayed = preview ?? currentUrl

  return (
    <fieldset className="space-y-3">
      <legend className="block text-sm font-medium font-inter text-charbon mb-1">
        Image produit
      </legend>

      {/* Aperçu */}
      <div className="flex items-start gap-4">
        <div className="shrink-0 w-24 h-24 rounded-btn border border-beige-clair bg-blanc-casse flex items-center justify-center overflow-hidden">
          {displayed ? (
            <Image
              src={displayed}
              alt="Aperçu"
              width={96}
              height={96}
              className="object-cover w-full h-full"
              unoptimized={!!preview} // blob URLs : pas d'optimisation Next.js
            />
          ) : (
            <span className="text-xs font-inter text-gris-chaud text-center px-2">
              Aucune image
            </span>
          )}
        </div>

        <div className="flex flex-col gap-2 pt-1">
          {/* Bouton de sélection */}
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="text-xs font-inter text-beige-dore hover:text-beige-dore-hover transition-colors"
          >
            {currentUrl ? "Changer l'image" : "Choisir une image"}
          </button>
          <p className="text-xs font-inter text-gris-chaud">
            JPG, PNG ou WebP — max 5 Mo
          </p>

          {/* Bouton supprimer — appel direct (pas de form imbriqué) */}
          {currentUrl && !preview && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={isPending}
              className="text-xs font-inter text-rouge-sobre hover:opacity-70 transition-opacity disabled:opacity-40"
            >
              {isPending ? 'Suppression…' : "Supprimer l'image"}
            </button>
          )}

          {/* Annuler la sélection locale */}
          {preview && (
            <button
              type="button"
              onClick={() => {
                if (preview) URL.revokeObjectURL(preview)
                setPreview(null)
                if (inputRef.current) inputRef.current.value = ''
              }}
              className="text-xs font-inter text-gris-chaud hover:text-charbon transition-colors"
            >
              Annuler
            </button>
          )}
        </div>
      </div>

      {/* Input file caché — name="image" est lu par le server action */}
      <input
        ref={inputRef}
        type="file"
        name="image"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={handleChange}
      />
    </fieldset>
  )
}

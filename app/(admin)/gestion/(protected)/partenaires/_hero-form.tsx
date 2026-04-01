'use client'

import { useRef, useState } from 'react'
import { useFormState, useFormStatus } from 'react-dom'
import Image from 'next/image'
import type { ActionState } from './actions'
import { updatePartenairesHero } from './actions'

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending} className="btn-primary text-sm">
      {pending ? 'Enregistrement…' : 'Mettre à jour l\'image'}
    </button>
  )
}

export function PartenairesHeroForm({ currentImageUrl }: { currentImageUrl: string }) {
  const [state, formAction] = useFormState<ActionState, FormData>(updatePartenairesHero, {})
  const [preview, setPreview] = useState<string | null>(currentImageUrl || null)

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) setPreview(URL.createObjectURL(file))
  }

  return (
    <div className="bg-white border border-beige-clair rounded-card p-5 mb-8">
      <p className="font-inter text-sm font-semibold text-charbon mb-4">Image hero de la page</p>
      <form action={formAction} encType="multipart/form-data" className="space-y-4">
        {state.error && (
          <div className="p-3 bg-rouge-fond text-rouge-sobre text-sm font-inter rounded-btn">
            {state.error}
          </div>
        )}
        {state.success && (
          <div className="p-3 bg-vert-fond text-vert-sobre text-sm font-inter rounded-btn">
            Image mise à jour.
          </div>
        )}
        {preview && (
          <div className="relative w-full max-w-xs h-24 rounded overflow-hidden border border-beige-clair">
            <Image src={preview} alt="Aperçu hero" fill className="object-cover" unoptimized />
          </div>
        )}
        <div className="flex items-center gap-4 flex-wrap">
          <input
            name="partenaires_hero_image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            required
            onChange={handleFileChange}
            className="text-sm font-inter text-charbon file:mr-3 file:py-1.5 file:px-3 file:rounded-btn file:border file:border-beige-clair file:text-xs file:font-inter file:bg-blanc-casse file:text-charbon hover:file:bg-beige-clair file:transition-colors cursor-pointer"
          />
          <SubmitButton />
        </div>
        <p className="text-xs font-inter text-gris-chaud">JPG, PNG ou WebP — max 5 Mo. Converti en WebP.</p>
      </form>
    </div>
  )
}

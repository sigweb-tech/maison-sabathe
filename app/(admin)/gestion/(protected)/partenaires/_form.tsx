'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useFormState, useFormStatus } from 'react-dom'
import Image from 'next/image'
import type { ActionState } from './actions'
import { RichTextEditor } from '@/components/ui/rich-text-editor'

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending} className="btn-primary">
      {pending ? 'Enregistrement…' : label}
    </button>
  )
}

const inputClass =
  'w-full px-3 py-2.5 text-sm font-inter text-charbon bg-white border border-beige-clair rounded-btn focus:outline-none focus:ring-2 focus:ring-beige-dore focus:border-transparent'
const labelClass = 'block text-sm font-medium font-inter text-charbon'
const hintClass  = 'text-xs font-inter text-gris-chaud mt-1'

type Props = {
  action: (prevState: ActionState, formData: FormData) => Promise<ActionState>
  submitLabel: string
  defaultValues?: {
    nom: string
    description: string
    lien: string
    image: string
    published: boolean
  }
}

export function PartenaireForm({ action, submitLabel, defaultValues }: Props) {
  const router = useRouter()
  const [state, formAction] = useFormState<ActionState, FormData>(action, {})
  const [preview, setPreview] = useState<string | null>(defaultValues?.image ?? null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (state.success) router.push('/gestion/partenaires')
  }, [state.success, router])

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) setPreview(URL.createObjectURL(file))
  }

  return (
    <form action={formAction} encType="multipart/form-data" className="space-y-6 max-w-2xl">
      {state.error && (
        <div className="p-3 bg-rouge-fond text-rouge-sobre text-sm font-inter rounded-btn">
          {state.error}
        </div>
      )}

      {/* Nom */}
      <div className="space-y-1.5">
        <label htmlFor="nom" className={labelClass}>Nom *</label>
        <input
          id="nom"
          name="nom"
          type="text"
          required
          defaultValue={defaultValues?.nom}
          className={inputClass}
          placeholder="Ex : Élevage Dupont"
        />
      </div>

      {/* Description */}
      <div className="space-y-1.5">
        <p className={labelClass}>Description</p>
        <RichTextEditor
          name="description"
          defaultValue={defaultValues?.description}
          minRows={5}
          full
        />
      </div>

      {/* Lien */}
      <div className="space-y-1.5">
        <label htmlFor="lien" className={labelClass}>Lien (URL)</label>
        <input
          id="lien"
          name="lien"
          type="url"
          defaultValue={defaultValues?.lien}
          className={inputClass}
          placeholder="https://exemple.fr"
        />
        <p className={hintClass}>Facultatif — la fiche sera cliquable si renseigné.</p>
      </div>

      {/* Image */}
      <div className="space-y-1.5">
        <p className={labelClass}>Image</p>
        {preview && (
          <div className="relative w-40 h-28 rounded overflow-hidden border border-beige-clair mb-2">
            <Image src={preview} alt="Aperçu" fill className="object-cover" unoptimized />
          </div>
        )}
        <input
          ref={fileRef}
          name="image"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="text-sm font-inter text-charbon file:mr-3 file:py-1.5 file:px-3 file:rounded-btn file:border file:border-beige-clair file:text-xs file:font-inter file:bg-blanc-casse file:text-charbon hover:file:bg-beige-clair file:transition-colors cursor-pointer"
        />
        <p className={hintClass}>JPG, PNG ou WebP — max 5 Mo. Converti automatiquement en WebP.</p>
      </div>

      {/* Published */}
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="published"
          name="published"
          value="1"
          defaultChecked={defaultValues?.published ?? false}
          className="w-4 h-4 accent-beige-dore rounded"
        />
        <label htmlFor="published" className="text-sm font-inter text-charbon cursor-pointer">
          Publier ce partenaire
        </label>
      </div>

      <div className="flex items-center gap-3 pt-2">
        <SubmitButton label={submitLabel} />
        <a
          href="/gestion/partenaires"
          className="text-sm font-inter text-gris-chaud hover:text-charbon transition-colors"
        >
          Annuler
        </a>
      </div>
    </form>
  )
}

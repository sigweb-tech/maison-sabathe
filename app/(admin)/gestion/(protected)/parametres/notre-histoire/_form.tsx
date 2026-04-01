'use client'

import Image from 'next/image'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useFormState, useFormStatus } from 'react-dom'
import type { ActionState } from './actions'
import { updateHistoire } from './actions'
import { RichTextEditor } from '@/components/ui/rich-text-editor'

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending} className="btn-primary">
      {pending ? 'Enregistrement…' : 'Enregistrer les modifications'}
    </button>
  )
}

type HistoireKey =
  | 'histoire_hero_image'
  | 'histoire_titre'
  | 'histoire_accroche'
  | 'histoire_texte'
  | 'histoire_image'
  | 'histoire_accroche_partenaires'
  | 'histoire_vignette_image'
  | 'histoire_vignette_titre'
  | 'histoire_vignette_accroche'

type Props = {
  params: Record<HistoireKey, string>
}

const inputClass =
  'w-full px-3 py-2.5 text-sm font-inter text-charbon bg-white border border-beige-clair rounded-btn focus:outline-none focus:ring-2 focus:ring-beige-dore focus:border-transparent'
const labelClass = 'block text-sm font-medium font-inter text-charbon'
const fileInputClass =
  'text-sm font-inter text-charbon file:mr-3 file:py-1.5 file:px-3 file:rounded-btn file:border file:border-beige-clair file:text-xs file:font-inter file:text-charbon file:bg-white hover:file:bg-blanc-casse'

export function HistoireForm({ params }: Props) {
  const router = useRouter()
  const [state, formAction] = useFormState<ActionState, FormData>(updateHistoire, {})

  useEffect(() => {
    if (state.success) router.push('/gestion/parametres')
  }, [state.success, router])

  return (
    <form action={formAction} encType="multipart/form-data" className="space-y-8 max-w-2xl">
      {state.error && (
        <div className="p-3 bg-rouge-fond text-rouge-sobre text-sm font-inter rounded-btn">
          {state.error}
        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* Vignette accueil                                                    */}
      {/* ------------------------------------------------------------------ */}
      <fieldset className="space-y-5">
        <legend className="font-inter text-xs font-semibold text-gris-chaud uppercase tracking-widest pb-3 border-b border-beige-clair w-full">
          Vignette — section accueil
        </legend>

        <div className="space-y-1.5">
          <p className={labelClass}>Image</p>
          {params.histoire_vignette_image && (
            <div className="relative w-40 aspect-[4/3] rounded-card overflow-hidden mb-2">
              <Image
                src={params.histoire_vignette_image}
                alt="Vignette accueil actuelle"
                fill
                className="object-cover"
              />
            </div>
          )}
          <input type="file" name="histoire_vignette_image" accept="image/jpeg,image/png,image/webp" className={fileInputClass} />
          <p className="text-xs font-inter text-gris-chaud">JPG, PNG ou WebP — max 5 Mo</p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="histoire_vignette_titre" className={labelClass}>Titre</label>
          <input
            id="histoire_vignette_titre"
            name="histoire_vignette_titre"
            type="text"
            defaultValue={params.histoire_vignette_titre}
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="histoire_vignette_accroche" className={labelClass}>Accroche</label>
          <input
            id="histoire_vignette_accroche"
            name="histoire_vignette_accroche"
            type="text"
            defaultValue={params.histoire_vignette_accroche}
            className={inputClass}
          />
        </div>
      </fieldset>

      {/* ------------------------------------------------------------------ */}
      {/* Page Notre histoire                                                 */}
      {/* ------------------------------------------------------------------ */}
      <fieldset className="space-y-5">
        <legend className="font-inter text-xs font-semibold text-gris-chaud uppercase tracking-widest pb-3 border-b border-beige-clair w-full">
          Page Notre histoire
        </legend>

        <div className="space-y-1.5">
          <p className={labelClass}>
            Image hero
            <span className="ml-2 text-xs font-normal text-gris-chaud">fond du bandeau en haut de page (optionnel)</span>
          </p>
          {params.histoire_hero_image && (
            <div className="relative w-full h-24 rounded-card overflow-hidden mb-2">
              <Image src={params.histoire_hero_image} alt="Image hero actuelle" fill className="object-cover" />
            </div>
          )}
          <input type="file" name="histoire_hero_image" accept="image/jpeg,image/png,image/webp" className={fileInputClass} />
          <p className="text-xs font-inter text-gris-chaud">JPG, PNG ou WebP — max 5 Mo</p>
        </div>

        <div className="space-y-1.5">
          <p className={labelClass}>
            Image principale
            <span className="ml-2 text-xs font-normal text-gris-chaud">reste fixe à gauche lors du défilement (desktop)</span>
          </p>
          {params.histoire_image && (
            <div className="relative w-40 aspect-[3/4] rounded-card overflow-hidden mb-2">
              <Image src={params.histoire_image} alt="Image sticky actuelle" fill className="object-cover" />
            </div>
          )}
          <input type="file" name="histoire_image" accept="image/jpeg,image/png,image/webp" className={fileInputClass} />
          <p className="text-xs font-inter text-gris-chaud">JPG, PNG ou WebP — max 5 Mo</p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="histoire_titre" className={labelClass}>Titre</label>
          <input
            id="histoire_titre"
            name="histoire_titre"
            type="text"
            defaultValue={params.histoire_titre}
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="histoire_accroche" className={labelClass}>
            Phrase d&apos;accroche
            <span className="ml-2 text-xs font-normal text-gris-chaud">affichée en italique sous le titre</span>
          </label>
          <input
            id="histoire_accroche"
            name="histoire_accroche"
            type="text"
            defaultValue={params.histoire_accroche}
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <p className={labelClass}>Texte</p>
          <RichTextEditor
            name="histoire_texte"
            defaultValue={params.histoire_texte}
            minRows={10}
          />
        </div>

        <div className="space-y-1.5">
          <p className={labelClass}>
            Accroche partenaires
            <span className="ml-2 text-xs font-normal text-gris-chaud">texte avant le bouton &laquo;&nbsp;Découvrir nos partenaires&nbsp;&raquo;</span>
          </p>
          <RichTextEditor
            name="histoire_accroche_partenaires"
            defaultValue={params.histoire_accroche_partenaires}
            minRows={3}
          />
        </div>
      </fieldset>

      <div className="flex items-center gap-3 pt-2">
        <SubmitButton />
        <a
          href="/gestion/parametres"
          className="text-sm font-inter text-gris-chaud hover:text-charbon transition-colors"
        >
          Annuler
        </a>
      </div>
    </form>
  )
}

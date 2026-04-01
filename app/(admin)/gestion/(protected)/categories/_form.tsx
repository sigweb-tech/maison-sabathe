'use client'

import { useFormState, useFormStatus } from 'react-dom'
import type { ActionState } from './actions'
import { ImageBlockCategorie } from './_image-block'

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending} className="btn-primary">
      {pending ? 'Enregistrement…' : label}
    </button>
  )
}

type Props = {
  action: (prevState: ActionState, formData: FormData) => Promise<ActionState>
  categorieId?: string   // undefined = création
  defaultValues?: {
    nom?: string
    slug?: string
    phrase_accroche?: string | null
    image?: string | null
    published?: boolean
  }
  submitLabel?: string
}

export function CategorieForm({
  action,
  categorieId,
  defaultValues,
  submitLabel = 'Enregistrer',
}: Props) {
  const [state, formAction] = useFormState(action, {})

  return (
    <form action={formAction} encType="multipart/form-data" className="space-y-5 max-w-lg">
      {/* Erreur générale */}
      {state.errors?.general && (
        <div className="p-3 bg-rouge-fond text-rouge-sobre text-sm font-inter rounded-btn">
          {state.errors.general[0]}
        </div>
      )}

      {/* Nom */}
      <div className="space-y-1.5">
        <label htmlFor="nom" className="block text-sm font-medium font-inter text-charbon">
          Nom <span className="text-rouge-sobre">*</span>
        </label>
        <input
          id="nom"
          name="nom"
          type="text"
          required
          defaultValue={defaultValues?.nom ?? ''}
          className="w-full px-3 py-2.5 text-sm font-inter text-charbon bg-white border border-beige-clair rounded-btn focus:outline-none focus:ring-2 focus:ring-beige-dore focus:border-transparent"
        />
        {state.errors?.nom && (
          <p className="text-xs text-rouge-sobre">{state.errors.nom[0]}</p>
        )}
      </div>

      {/* Phrase d'accroche */}
      <div className="space-y-1.5">
        <label htmlFor="phrase_accroche" className="block text-sm font-medium font-inter text-charbon">
          Phrase d&apos;accroche
        </label>
        <input
          id="phrase_accroche"
          name="phrase_accroche"
          type="text"
          maxLength={200}
          defaultValue={defaultValues?.phrase_accroche ?? ''}
          className="w-full px-3 py-2.5 text-sm font-inter text-charbon bg-white border border-beige-clair rounded-btn focus:outline-none focus:ring-2 focus:ring-beige-dore focus:border-transparent"
        />
        {state.errors?.phrase_accroche && (
          <p className="text-xs text-rouge-sobre">{state.errors.phrase_accroche[0]}</p>
        )}
      </div>

      {/* Image */}
      {categorieId ? (
        <>
          <ImageBlockCategorie
            categorieId={categorieId}
            currentUrl={defaultValues?.image ?? null}
          />
          {state.errors?.image && (
            <p className="text-xs text-rouge-sobre -mt-2">{state.errors.image[0]}</p>
          )}
        </>
      ) : (
        <fieldset className="space-y-1.5">
          <legend className="block text-sm font-medium font-inter text-charbon mb-1">
            Image catégorie
          </legend>
          <input
            type="file"
            name="image"
            accept="image/jpeg,image/png,image/webp"
            className="text-sm font-inter text-charbon file:mr-3 file:py-1.5 file:px-3 file:rounded-btn file:border file:border-beige-clair file:text-xs file:font-inter file:text-charbon file:bg-white hover:file:bg-blanc-casse"
          />
          <p className="text-xs font-inter text-gris-chaud">JPG, PNG ou WebP — max 5 Mo</p>
          {state.errors?.image && (
            <p className="text-xs text-rouge-sobre">{state.errors.image[0]}</p>
          )}
        </fieldset>
      )}

      {/* Published */}
      <div className="pt-1">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            name="published"
            type="checkbox"
            defaultChecked={defaultValues?.published ?? true}
            className="w-4 h-4 rounded accent-beige-dore"
          />
          <span className="text-sm font-inter text-charbon">Publié (visible sur le site)</span>
        </label>
      </div>

      <div className="flex items-center gap-3 pt-2">
        <SubmitButton label={submitLabel} />
        <a
          href="/gestion/categories"
          className="text-sm font-inter text-gris-chaud hover:text-charbon transition-colors"
        >
          Annuler
        </a>
      </div>
    </form>
  )
}

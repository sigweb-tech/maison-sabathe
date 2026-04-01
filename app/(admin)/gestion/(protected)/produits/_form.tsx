'use client'

import { useEffect, useRef, useState } from 'react'
import { useFormState, useFormStatus } from 'react-dom'
import type { ActionState } from './actions'
import type { Tables, TypePrix, Caracteristique, OptionProduit } from '@/types/database'
import { ImageBlock } from './_image-block'

// ---------------------------------------------------------------------------
// Types internes du formulaire (strings pour les inputs numériques)
// ---------------------------------------------------------------------------

type CaracteristiqueForm = { label: string; valeur: string }
type SousOptionForm = { label: string; prix: string }
type OptionForm = { label: string; sousOptions: SousOptionForm[] }

// ---------------------------------------------------------------------------
// Bouton submit
// ---------------------------------------------------------------------------

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending} className="btn-primary">
      {pending ? 'Enregistrement…' : label}
    </button>
  )
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

type Props = {
  action: (prevState: ActionState, formData: FormData) => Promise<ActionState>
  categories: Pick<Tables<'categories'>, 'id' | 'nom'>[]
  productId?: string
  defaultValues?: {
    nom?: string
    categorie_id?: string
    phrase_accroche?: string | null
    description?: string | null
    type_prix?: TypePrix
    prix_min?: number | null
    prix_max?: number | null
    caracteristiques?: Caracteristique[] | null
    informations?: string[] | null
    options?: OptionProduit[] | null
    image?: string | null
    published?: boolean
    en_stock?: boolean
  }
  submitLabel?: string
}

// ---------------------------------------------------------------------------
// Classes Tailwind partagées
// ---------------------------------------------------------------------------

const inputClass =
  'w-full px-3 py-2.5 text-sm font-inter text-charbon bg-white border border-beige-clair rounded-btn focus:outline-none focus:ring-2 focus:ring-beige-dore focus:border-transparent'
const labelClass = 'block text-sm font-medium font-inter text-charbon'
const errorClass = 'text-xs text-rouge-sobre'
const smallInputClass =
  'px-2.5 py-2 text-sm font-inter text-charbon bg-white border border-beige-clair rounded-btn focus:outline-none focus:ring-2 focus:ring-beige-dore focus:border-transparent'
const removeButtonClass =
  'shrink-0 text-xs text-rouge-sobre hover:opacity-70 transition-opacity px-1.5 py-1'

// ---------------------------------------------------------------------------
// Composant principal
// ---------------------------------------------------------------------------

export function ProduitForm({
  action,
  categories,
  productId,
  defaultValues,
  submitLabel = 'Enregistrer',
}: Props) {
  const [state, formAction] = useFormState(action, {})

  // --- Prix ---
  const [typePrix, setTypePrix] = useState<TypePrix>(defaultValues?.type_prix ?? 'fixe')

  // --- Caractéristiques ---
  const [caracteristiques, setCaracteristiques] = useState<CaracteristiqueForm[]>(
    defaultValues?.caracteristiques?.map((c) => ({ label: c.label, valeur: c.valeur })) ?? []
  )

  // --- Informations ---
  const [informations, setInformations] = useState<string[]>(
    defaultValues?.informations ?? []
  )

  // --- Options ---
  const [options, setOptions] = useState<OptionForm[]>(
    defaultValues?.options?.map((o) => ({
      label: o.label,
      sousOptions: o.sousOptions.map((s) => ({
        label: s.label,
        prix: s.prix != null ? String(s.prix) : '',
      })),
    })) ?? []
  )

  // -------------------------------------------------------------------------
  // Refs pour les hidden inputs — écriture directe dans la propriété DOM .value
  // (React contrôle l'attribut value, pas la propriété — FormData lit la propriété)
  // -------------------------------------------------------------------------

  const caracteristiquesRef = useRef<HTMLInputElement>(null)
  const informationsRef = useRef<HTMLInputElement>(null)
  const optionsRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (caracteristiquesRef.current) {
      caracteristiquesRef.current.value = JSON.stringify(
        caracteristiques.map((c) => ({ label: c.label, valeur: c.valeur }))
      )
    }
  }, [caracteristiques])

  useEffect(() => {
    if (informationsRef.current) {
      informationsRef.current.value = JSON.stringify(informations)
    }
  }, [informations])

  useEffect(() => {
    if (optionsRef.current) {
      optionsRef.current.value = JSON.stringify(
        options.map((o) => ({
          label: o.label,
          sousOptions: o.sousOptions.map((s) => ({
            label: s.label,
            prix: s.prix !== '' ? Number(s.prix) : null,
          })),
        }))
      )
    }
  }, [options])

  // -------------------------------------------------------------------------
  // Handlers caractéristiques
  // -------------------------------------------------------------------------

  const addCaracteristique = () =>
    setCaracteristiques((prev) => [...prev, { label: '', valeur: '' }])

  const removeCaracteristique = (i: number) =>
    setCaracteristiques((prev) => prev.filter((_, idx) => idx !== i))

  const updateCaracteristique = (i: number, field: 'label' | 'valeur', value: string) =>
    setCaracteristiques((prev) => {
      const next = [...prev]
      next[i] = { ...next[i], [field]: value }
      return next
    })

  // -------------------------------------------------------------------------
  // Handlers options
  // -------------------------------------------------------------------------

  const addOption = () =>
    setOptions((prev) => [...prev, { label: '', sousOptions: [] }])

  const removeOption = (i: number) =>
    setOptions((prev) => prev.filter((_, idx) => idx !== i))

  const updateOptionLabel = (i: number, value: string) =>
    setOptions((prev) => {
      const next = [...prev]
      next[i] = { ...next[i], label: value }
      return next
    })

  const addSousOption = (optIdx: number) =>
    setOptions((prev) => {
      const next = [...prev]
      next[optIdx] = {
        ...next[optIdx],
        sousOptions: [...next[optIdx].sousOptions, { label: '', prix: '' }],
      }
      return next
    })

  const removeSousOption = (optIdx: number, soIdx: number) =>
    setOptions((prev) => {
      const next = [...prev]
      next[optIdx] = {
        ...next[optIdx],
        sousOptions: next[optIdx].sousOptions.filter((_, idx) => idx !== soIdx),
      }
      return next
    })

  const updateSousOption = (
    optIdx: number,
    soIdx: number,
    field: 'label' | 'prix',
    value: string
  ) =>
    setOptions((prev) => {
      const next = [...prev]
      const nextSous = [...next[optIdx].sousOptions]
      nextSous[soIdx] = { ...nextSous[soIdx], [field]: value }
      next[optIdx] = { ...next[optIdx], sousOptions: nextSous }
      return next
    })

  // -------------------------------------------------------------------------
  // Rendu
  // -------------------------------------------------------------------------

  return (
    <form action={formAction} encType="multipart/form-data" className="space-y-6 max-w-2xl">
      {/* Hidden inputs — valeur gérée via ref+useEffect pour que FormData la lise */}
      <input
        ref={caracteristiquesRef}
        type="hidden"
        name="caracteristiques"
        defaultValue={JSON.stringify(
          defaultValues?.caracteristiques?.map((c) => ({ label: c.label, valeur: c.valeur })) ?? []
        )}
      />
      <input
        ref={informationsRef}
        type="hidden"
        name="informations"
        defaultValue={JSON.stringify(defaultValues?.informations ?? [])}
      />
      <input
        ref={optionsRef}
        type="hidden"
        name="options"
        defaultValue={JSON.stringify(
          defaultValues?.options?.map((o) => ({
            label: o.label,
            sousOptions: o.sousOptions.map((s) => ({
              label: s.label,
              prix: s.prix ?? null,
            })),
          })) ?? []
        )}
      />

      {/* Erreur générale */}
      {state.errors?.general && (
        <div className="p-3 bg-rouge-fond text-rouge-sobre text-sm font-inter rounded-btn">
          {state.errors.general[0]}
        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* Catégorie */}
      {/* ------------------------------------------------------------------ */}
      <div className="space-y-1.5">
        <label htmlFor="categorie_id" className={labelClass}>
          Catégorie <span className="text-rouge-sobre">*</span>
        </label>
        <select
          id="categorie_id"
          name="categorie_id"
          required
          defaultValue={defaultValues?.categorie_id ?? ''}
          className={inputClass}
        >
          <option value="" disabled>
            Sélectionner une catégorie
          </option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.nom}
            </option>
          ))}
        </select>
        {state.errors?.categorie_id && (
          <p className={errorClass}>{state.errors.categorie_id[0]}</p>
        )}
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Nom */}
      {/* ------------------------------------------------------------------ */}
      <div className="space-y-1.5">
        <label htmlFor="nom" className={labelClass}>
          Nom <span className="text-rouge-sobre">*</span>
        </label>
        <input
          id="nom"
          name="nom"
          type="text"
          required
          defaultValue={defaultValues?.nom ?? ''}
          className={inputClass}
        />
        {state.errors?.nom && <p className={errorClass}>{state.errors.nom[0]}</p>}
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Phrase d'accroche */}
      {/* ------------------------------------------------------------------ */}
      <div className="space-y-1.5">
        <label htmlFor="phrase_accroche" className={labelClass}>
          Phrase d&apos;accroche
        </label>
        <input
          id="phrase_accroche"
          name="phrase_accroche"
          type="text"
          defaultValue={defaultValues?.phrase_accroche ?? ''}
          className={inputClass}
        />
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Description */}
      {/* ------------------------------------------------------------------ */}
      <div className="space-y-1.5">
        <label htmlFor="description" className={labelClass}>
          Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          defaultValue={defaultValues?.description ?? ''}
          className={`${inputClass} resize-y`}
        />
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Image */}
      {/* ------------------------------------------------------------------ */}
      {productId && (
        <>
          <ImageBlock
            produitId={productId}
            currentUrl={defaultValues?.image ?? null}
          />
          {state.errors?.image && (
            <p className="text-xs text-rouge-sobre -mt-2">{state.errors.image[0]}</p>
          )}
        </>
      )}
      {!productId && (
        <fieldset className="space-y-1.5">
          <legend className="block text-sm font-medium font-inter text-charbon mb-1">
            Image produit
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

      {/* ------------------------------------------------------------------ */}
      {/* Prix */}
      {/* ------------------------------------------------------------------ */}
      <fieldset className="space-y-3">
        <legend className={`${labelClass} mb-1`}>Prix</legend>

        {/* Type de prix */}
        <div className="space-y-1.5">
          <label htmlFor="type_prix" className="block text-xs font-inter text-gris-chaud">
            Mode d&apos;affichage
          </label>
          <select
            id="type_prix"
            name="type_prix"
            value={typePrix}
            onChange={(e) => setTypePrix(e.target.value as TypePrix)}
            className={`${inputClass} w-auto`}
          >
            <option value="fixe">Prix fixe</option>
            <option value="a_partir_de">À partir de</option>
            <option value="fourchette">Fourchette (min – max)</option>
          </select>
        </div>

        {/* Champs prix conditionnels */}
        {typePrix === 'fixe' && (
          <div className="space-y-1.5">
            <label htmlFor="prix_min" className="block text-xs font-inter text-gris-chaud">
              Prix (€)
            </label>
            <input
              id="prix_min"
              name="prix_min"
              type="number"
              min="0"
              step="0.01"
              defaultValue={defaultValues?.prix_min ?? ''}
              className={`${inputClass} w-40`}
            />
            {state.errors?.prix_min && <p className={errorClass}>{state.errors.prix_min[0]}</p>}
          </div>
        )}

        {typePrix === 'a_partir_de' && (
          <div className="space-y-1.5">
            <label htmlFor="prix_min" className="block text-xs font-inter text-gris-chaud">
              Prix à partir de (€)
            </label>
            <input
              id="prix_min"
              name="prix_min"
              type="number"
              min="0"
              step="0.01"
              defaultValue={defaultValues?.prix_min ?? ''}
              className={`${inputClass} w-40`}
            />
            {state.errors?.prix_min && <p className={errorClass}>{state.errors.prix_min[0]}</p>}
          </div>
        )}

        {typePrix === 'fourchette' && (
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="prix_min" className="block text-xs font-inter text-gris-chaud">
                Prix minimum (€)
              </label>
              <input
                id="prix_min"
                name="prix_min"
                type="number"
                min="0"
                step="0.01"
                defaultValue={defaultValues?.prix_min ?? ''}
                className={inputClass}
              />
              {state.errors?.prix_min && (
                <p className={errorClass}>{state.errors.prix_min[0]}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <label htmlFor="prix_max" className="block text-xs font-inter text-gris-chaud">
                Prix maximum (€)
              </label>
              <input
                id="prix_max"
                name="prix_max"
                type="number"
                min="0"
                step="0.01"
                defaultValue={defaultValues?.prix_max ?? ''}
                className={inputClass}
              />
              {state.errors?.prix_max && (
                <p className={errorClass}>{state.errors.prix_max[0]}</p>
              )}
            </div>
          </div>
        )}
      </fieldset>

      {/* ------------------------------------------------------------------ */}
      {/* Caractéristiques */}
      {/* ------------------------------------------------------------------ */}
      <fieldset className="space-y-3">
        <legend className={`${labelClass} mb-1`}>
          Caractéristiques
          <span className="ml-2 text-xs font-normal text-gris-chaud">facultatif</span>
        </legend>

        {caracteristiques.length > 0 && (
          <div className="space-y-2">
            {caracteristiques.map((c, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Label"
                  value={c.label}
                  onChange={(e) => updateCaracteristique(i, 'label', e.target.value)}
                  className={`${smallInputClass} flex-1`}
                />
                <input
                  type="text"
                  placeholder="Valeur"
                  value={c.valeur}
                  onChange={(e) => updateCaracteristique(i, 'valeur', e.target.value)}
                  className={`${smallInputClass} flex-1`}
                />
                <button
                  type="button"
                  onClick={() => removeCaracteristique(i)}
                  className={removeButtonClass}
                  aria-label="Supprimer"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={addCaracteristique}
          className="text-xs font-inter text-beige-dore hover:text-beige-dore-hover transition-colors"
        >
          + Ajouter une caractéristique
        </button>
      </fieldset>

      {/* ------------------------------------------------------------------ */}
      {/* Informations */}
      {/* ------------------------------------------------------------------ */}
      <fieldset className="space-y-3">
        <legend className={`${labelClass} mb-1`}>
          Informations
          <span className="ml-2 text-xs font-normal text-gris-chaud">facultatif</span>
        </legend>

        {informations.length > 0 && (
          <div className="space-y-2">
            {informations.map((info, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Ex: Produit frais, à consommer sous 3 jours"
                  value={info}
                  onChange={(e) =>
                    setInformations((prev) => {
                      const next = [...prev]
                      next[i] = e.target.value
                      return next
                    })
                  }
                  className={`${smallInputClass} flex-1`}
                />
                <button
                  type="button"
                  onClick={() => setInformations((prev) => prev.filter((_, idx) => idx !== i))}
                  className={removeButtonClass}
                  aria-label="Supprimer"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => setInformations((prev) => [...prev, ''])}
          className="text-xs font-inter text-beige-dore hover:text-beige-dore-hover transition-colors"
        >
          + Ajouter une information
        </button>
      </fieldset>

      {/* ------------------------------------------------------------------ */}
      {/* Options */}
      {/* ------------------------------------------------------------------ */}
      <fieldset className="space-y-3">
        <legend className={`${labelClass} mb-1`}>
          Options
          <span className="ml-2 text-xs font-normal text-gris-chaud">facultatif</span>
        </legend>

        {options.length > 0 && (
          <div className="space-y-4">
            {options.map((opt, optIdx) => (
              <div
                key={optIdx}
                className="border border-beige-clair rounded-btn p-3 space-y-2.5"
              >
                {/* Nom de l'option */}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Nom de l'option (ex: Découpe)"
                    value={opt.label}
                    onChange={(e) => updateOptionLabel(optIdx, e.target.value)}
                    className={`${smallInputClass} flex-1`}
                  />
                  <button
                    type="button"
                    onClick={() => removeOption(optIdx)}
                    className={`${removeButtonClass} text-rouge-sobre`}
                    aria-label="Supprimer l'option"
                  >
                    ×
                  </button>
                </div>

                {/* Valeurs */}
                {opt.sousOptions.length > 0 && (
                  <div className="space-y-1.5 pl-3 border-l-2 border-beige-clair">
                    {opt.sousOptions.map((so, soIdx) => (
                      <div key={soIdx} className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="Valeur (ex: Entière)"
                          value={so.label}
                          onChange={(e) =>
                            updateSousOption(optIdx, soIdx, 'label', e.target.value)
                          }
                          className={`${smallInputClass} flex-1`}
                        />
                        <input
                          type="number"
                          placeholder="Prix (€)"
                          min="0"
                          step="0.01"
                          value={so.prix}
                          onChange={(e) =>
                            updateSousOption(optIdx, soIdx, 'prix', e.target.value)
                          }
                          className={`${smallInputClass} w-24`}
                        />
                        <button
                          type="button"
                          onClick={() => removeSousOption(optIdx, soIdx)}
                          className={removeButtonClass}
                          aria-label="Supprimer la valeur"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => addSousOption(optIdx)}
                  className="text-xs font-inter text-gris-chaud hover:text-charbon transition-colors"
                >
                  + Ajouter une valeur
                </button>
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={addOption}
          className="text-xs font-inter text-beige-dore hover:text-beige-dore-hover transition-colors"
        >
          + Ajouter une option
        </button>
      </fieldset>

      <div className="flex flex-wrap gap-6 pt-1">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            name="published"
            value="true"
            defaultChecked={defaultValues?.published ?? true}
            className="w-4 h-4 accent-beige-dore"
          />
          <span className="text-sm font-inter text-charbon">Publié</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            name="en_stock"
            value="true"
            defaultChecked={defaultValues?.en_stock ?? true}
            className="w-4 h-4 accent-beige-dore"
          />
          <span className="text-sm font-inter text-charbon">En stock</span>
        </label>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Actions */}
      {/* ------------------------------------------------------------------ */}
      <div className="flex items-center gap-3 pt-2">
        <SubmitButton label={submitLabel} />
        <a
          href="/gestion/produits"
          className="text-sm font-inter text-gris-chaud hover:text-charbon transition-colors"
        >
          Annuler
        </a>
      </div>
    </form>
  )
}

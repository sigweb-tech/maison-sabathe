'use client'

import { useFormState, useFormStatus } from 'react-dom'
import { programmerLotFlash, type ActionState } from './actions'

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending} className="btn-primary">
      {pending ? 'Programmation…' : 'Programmer ce lot flash'}
    </button>
  )
}

const inputClass =
  'w-full px-3 py-2.5 text-sm font-inter text-charbon bg-white border border-beige-clair rounded-btn focus:outline-none focus:ring-2 focus:ring-beige-dore focus:border-transparent'
const labelClass = 'block text-sm font-medium font-inter text-charbon'
const errorClass = 'text-xs text-rouge-sobre'

type LotFlashOption = {
  id: string
  nom: string
  published: boolean
}

type Props = {
  lots: LotFlashOption[]
}

export function LotFlashProgrammationForm({ lots }: Props) {
  const [state, formAction] = useFormState<ActionState, FormData>(programmerLotFlash, {})

  if (state.success) {
    return (
      <div className="p-3 bg-vert-ok/10 border border-vert-ok/30 text-vert-ok text-sm font-inter rounded-btn">
        Lot flash programmé avec succès.{' '}
        <a href="/gestion/programmation" className="underline">
          Rafraîchir
        </a>
      </div>
    )
  }

  return (
    <form action={formAction} className="space-y-4">
      {state.errors?.general && (
        <div className="p-3 bg-rouge-fond text-rouge-sobre text-sm font-inter rounded-btn">
          {state.errors.general[0]}
        </div>
      )}

      {/* Sélection du lot flash */}
      <div className="space-y-1.5">
        <label htmlFor="lot_flash_id" className={labelClass}>
          Lot flash à diffuser <span className="text-rouge-sobre">*</span>
        </label>
        {lots.length === 0 ? (
          <p className="text-sm font-inter text-gris-chaud">
            Aucun lot flash dans la bibliothèque.{' '}
            <a href="/gestion/lots-flash/nouveau" className="text-beige-dore hover:underline">
              En créer un
            </a>
          </p>
        ) : (
          <select id="lot_flash_id" name="lot_flash_id" required className={inputClass}>
            <option value="">— Choisir un lot flash —</option>
            {lots.map((lot) => (
              <option key={lot.id} value={lot.id}>
                {lot.nom}
                {!lot.published ? ' (brouillon)' : ''}
              </option>
            ))}
          </select>
        )}
        {state.errors?.lot_flash_id && (
          <p className={errorClass}>{state.errors.lot_flash_id[0]}</p>
        )}
      </div>

      {/* Dates */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="date_debut" className={labelClass}>
            Début de diffusion <span className="text-rouge-sobre">*</span>
          </label>
          <input
            id="date_debut"
            name="date_debut"
            type="datetime-local"
            required
            className={inputClass}
          />
          {state.errors?.date_debut && (
            <p className={errorClass}>{state.errors.date_debut[0]}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <label htmlFor="date_fin" className={labelClass}>
            Fin de diffusion <span className="text-rouge-sobre">*</span>
          </label>
          <input
            id="date_fin"
            name="date_fin"
            type="datetime-local"
            required
            className={inputClass}
          />
          {state.errors?.date_fin && (
            <p className={errorClass}>{state.errors.date_fin[0]}</p>
          )}
        </div>
      </div>

      {/* Publié */}
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          name="published"
          value="true"
          defaultChecked
          className="w-4 h-4 accent-beige-dore"
        />
        <span className="text-sm font-inter text-charbon">Activer la diffusion immédiatement</span>
      </label>

      <SubmitButton />
    </form>
  )
}

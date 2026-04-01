'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useFormState, useFormStatus } from 'react-dom'
import type { ActionState } from './actions'
import { updateNousTrouver } from './actions'

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending} className="btn-primary">
      {pending ? 'Enregistrement…' : 'Enregistrer les modifications'}
    </button>
  )
}

const inputClass =
  'w-full px-3 py-2.5 text-sm font-inter text-charbon bg-white border border-beige-clair rounded-btn focus:outline-none focus:ring-2 focus:ring-beige-dore focus:border-transparent'
const labelClass = 'block text-sm font-medium font-inter text-charbon'
const hintClass  = 'text-xs font-inter text-gris-chaud mt-1'

type Props = {
  params: {
    contact_adresse: string
    contact_telephone: string
    contact_email: string
    contact_horaires: string
  }
}

export function NousTrouverForm({ params }: Props) {
  const router = useRouter()
  const [state, formAction] = useFormState<ActionState, FormData>(updateNousTrouver, {})

  useEffect(() => {
    if (state.success) router.push('/gestion/parametres')
  }, [state.success, router])

  return (
    <form action={formAction} className="space-y-6 max-w-xl">
      {state.error && (
        <div className="p-3 bg-rouge-fond text-rouge-sobre text-sm font-inter rounded-btn">
          {state.error}
        </div>
      )}

      <div className="space-y-1.5">
        <label htmlFor="contact_adresse" className={labelClass}>Adresse</label>
        <input
          id="contact_adresse"
          name="contact_adresse"
          type="text"
          defaultValue={params.contact_adresse}
          className={inputClass}
          placeholder="35 chemin Jouan de l'homme, 32600 Ségoufielle"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="contact_telephone" className={labelClass}>Téléphone</label>
        <input
          id="contact_telephone"
          name="contact_telephone"
          type="text"
          defaultValue={params.contact_telephone}
          className={inputClass}
          placeholder="05 62 07 34 85"
        />
        <p className={hintClass}>Format : 05 62 07 34 85 (le lien tel: est généré automatiquement)</p>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="contact_email" className={labelClass}>Email</label>
        <input
          id="contact_email"
          name="contact_email"
          type="email"
          defaultValue={params.contact_email}
          className={inputClass}
          placeholder="boucherie.sabathe@gmail.com"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="contact_horaires" className={labelClass}>Horaires</label>
        <textarea
          id="contact_horaires"
          name="contact_horaires"
          rows={5}
          defaultValue={params.contact_horaires}
          className={`${inputClass} resize-none`}
          placeholder={'Mar–Ven : 8h–12h30 / 15h–19h\nSamedi : 8h–13h\nFermé dim. & lun.'}
        />
        <p className={hintClass}>Une ligne par plage horaire — les retours à la ligne sont conservés.</p>
      </div>

      <div className="flex items-center gap-3 pt-2">
        <SubmitButton />
        <a href="/gestion/parametres" className="text-sm font-inter text-gris-chaud hover:text-charbon transition-colors">
          Annuler
        </a>
      </div>
    </form>
  )
}

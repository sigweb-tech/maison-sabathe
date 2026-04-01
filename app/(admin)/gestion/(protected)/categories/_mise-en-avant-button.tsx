'use client'

import { useFormState } from 'react-dom'
import { updateCategorieMiseEnAvant } from './actions'
import type { MiseEnAvantState } from './actions'

type Props = {
  id: string
  miseEnAvant: boolean
  quotaReached: boolean
}

export function MiseEnAvantCategorieButton({ id, miseEnAvant, quotaReached }: Props) {
  const action = updateCategorieMiseEnAvant.bind(null, id, !miseEnAvant)
  const [state, formAction] = useFormState<MiseEnAvantState, FormData>(action, {})

  const blocked = quotaReached && !miseEnAvant

  return (
    <div>
      <form action={formAction}>
        <button
          type="submit"
          disabled={blocked}
          title={
            blocked
              ? "Quota atteint — retirez d'abord une catégorie à la une"
              : miseEnAvant
              ? 'Retirer de la une'
              : 'Mettre à la une'
          }
          className={`text-xs font-inter px-2 py-1 rounded-btn border transition-colors ${
            miseEnAvant
              ? 'bg-beige-dore/10 border-beige-dore text-beige-dore hover:bg-beige-dore/20'
              : blocked
              ? 'bg-white border-beige-clair text-gris-chaud/40 cursor-not-allowed'
              : 'bg-white border-beige-clair text-gris-chaud hover:border-beige-dore hover:text-beige-dore'
          }`}
        >
          {miseEnAvant ? '★ Une' : '☆ Une'}
        </button>
      </form>
      {state.error && (
        <p className="text-xs text-rouge-sobre mt-1 max-w-[160px] text-left">{state.error}</p>
      )}
    </div>
  )
}

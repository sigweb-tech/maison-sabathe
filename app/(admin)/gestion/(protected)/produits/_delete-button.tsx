'use client'

import { deleteProduit } from './actions'

export function DeleteProduitButton({ id, nom }: { id: string; nom: string }) {
  return (
    <form
      action={deleteProduit.bind(null, id)}
      onSubmit={(e) => {
        if (!confirm(`Supprimer « ${nom} » ?`)) {
          e.preventDefault()
        }
      }}
    >
      <button
        type="submit"
        className="text-xs text-rouge-sobre hover:opacity-70 transition-opacity"
      >
        Supprimer
      </button>
    </form>
  )
}

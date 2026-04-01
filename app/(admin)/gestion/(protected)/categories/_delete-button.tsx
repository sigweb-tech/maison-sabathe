'use client'

import { deleteCategorie } from './actions'

export function DeleteCategorieButton({ id, nom }: { id: string; nom: string }) {
  return (
    <form
      action={deleteCategorie.bind(null, id)}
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

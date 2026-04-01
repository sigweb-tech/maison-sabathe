'use client'

import { useTransition } from 'react'
import { deletePartenaire } from './actions'

export function DeletePartenaireButton({ id, nom }: { id: string; nom: string }) {
  const [isPending, startTransition] = useTransition()

  function handleClick() {
    if (!confirm(`Supprimer « ${nom} » ?`)) return
    startTransition(async () => { await deletePartenaire(id) })
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      className="text-xs font-inter text-rouge-sobre hover:opacity-70 transition-opacity disabled:opacity-40"
    >
      {isPending ? 'Suppression…' : 'Supprimer'}
    </button>
  )
}

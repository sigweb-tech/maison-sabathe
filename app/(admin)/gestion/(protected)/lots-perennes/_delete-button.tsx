'use client'

import { useTransition } from 'react'
import { deleteLotPerenne } from './actions'

type Props = {
  id: string
  nom: string
}

export function DeleteLotPereenneButton({ id, nom }: Props) {
  const [isPending, startTransition] = useTransition()

  function handleClick() {
    if (!confirm(`Supprimer « ${nom} » ? Cette action est irréversible.`)) return
    startTransition(async () => {
      await deleteLotPerenne(id)
    })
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

'use client'

import { useTransition } from 'react'
import { supprimerProgrammation } from './actions'

type Props = {
  id: string
  lotFlashId: string | null
}

export function DeleteCreneauButton({ id, lotFlashId }: Props) {
  const [isPending, startTransition] = useTransition()

  function handleClick() {
    if (!confirm('Supprimer ce créneau de diffusion ?')) return
    startTransition(() => {
      supprimerProgrammation(id, lotFlashId)
    })
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      className="text-xs font-inter text-rouge-sobre hover:opacity-70 transition-opacity disabled:opacity-40"
    >
      {isPending ? '…' : 'Supprimer'}
    </button>
  )
}

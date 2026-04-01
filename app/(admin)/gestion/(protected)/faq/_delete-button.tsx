'use client'

import { useTransition } from 'react'
import { deleteFaqItem } from './actions'

export function DeleteFaqItemButton({ id, question }: { id: string; question: string }) {
  const [isPending, startTransition] = useTransition()

  function handleClick() {
    if (!confirm(`Supprimer « ${question} » ?`)) return
    startTransition(async () => { await deleteFaqItem(id) })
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

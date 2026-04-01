'use client'

import { useTransition } from 'react'
import { togglePublishPartenaire } from './actions'

export function PublishPartenaireButton({ id, published }: { id: string; published: boolean }) {
  const [isPending, startTransition] = useTransition()

  return (
    <button
      type="button"
      onClick={() => startTransition(async () => { await togglePublishPartenaire(id, published) })}
      disabled={isPending}
      className={`text-xs font-inter transition-opacity disabled:opacity-40 ${
        published ? 'text-vert-sobre hover:opacity-70' : 'text-gris-chaud hover:text-charbon'
      }`}
    >
      {isPending ? '…' : published ? 'Publié' : 'Brouillon'}
    </button>
  )
}

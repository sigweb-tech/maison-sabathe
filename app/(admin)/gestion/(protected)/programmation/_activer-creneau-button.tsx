'use client'

import { useState, useTransition } from 'react'
import { activerCreneau } from './actions'

type Props = {
  id: string
  lotFlashId: string
}

export function ActiverCreneauButton({ id, lotFlashId }: Props) {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function handleClick() {
    setError(null)
    startTransition(async () => {
      const result = await activerCreneau(id, lotFlashId)
      if (result.error) setError(result.error)
    })
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        className="text-xs font-inter text-vert-ok hover:opacity-70 transition-opacity disabled:opacity-40"
      >
        {isPending ? '…' : 'Activer'}
      </button>
      {error && (
        <p className="text-xs font-inter text-rouge-sobre max-w-xs text-right">{error}</p>
      )}
    </div>
  )
}

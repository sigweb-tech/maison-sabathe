'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useFormState, useFormStatus } from 'react-dom'
import type { ActionState } from './actions'
import { updatePolitiqueConfidentialite } from './actions'
import { RichTextEditor } from '@/components/ui/rich-text-editor'

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending} className="btn-primary">
      {pending ? 'Enregistrement…' : 'Enregistrer les modifications'}
    </button>
  )
}

type Props = { defaultValue: string }

export function PolitiqueConfidentialiteForm({ defaultValue }: Props) {
  const router = useRouter()
  const [state, formAction] = useFormState<ActionState, FormData>(updatePolitiqueConfidentialite, {})

  useEffect(() => {
    if (state.success) router.push('/gestion/parametres')
  }, [state.success, router])

  return (
    <form action={formAction} className="space-y-6 max-w-3xl">
      {state.error && (
        <div className="p-3 bg-rouge-fond text-rouge-sobre text-sm font-inter rounded-btn">
          {state.error}
        </div>
      )}

      <div className="space-y-1.5">
        <p className="block text-sm font-medium font-inter text-charbon">Contenu</p>
        <RichTextEditor
          name="politique_confidentialite"
          defaultValue={defaultValue}
          minRows={30}
          full
        />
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

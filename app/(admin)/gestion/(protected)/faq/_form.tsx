'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useFormState, useFormStatus } from 'react-dom'
import type { ActionState } from './actions'
import { RichTextEditor } from '@/components/ui/rich-text-editor'

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending} className="btn-primary">
      {pending ? 'Enregistrement…' : label}
    </button>
  )
}

const inputClass =
  'w-full px-3 py-2.5 text-sm font-inter text-charbon bg-white border border-beige-clair rounded-btn focus:outline-none focus:ring-2 focus:ring-beige-dore focus:border-transparent'
const labelClass = 'block text-sm font-medium font-inter text-charbon'

type Props = {
  action: (prevState: ActionState, formData: FormData) => Promise<ActionState>
  submitLabel: string
  defaultValues?: { question: string; reponse: string; published: boolean }
}

export function FaqItemForm({ action, submitLabel, defaultValues }: Props) {
  const router = useRouter()
  const [state, formAction] = useFormState<ActionState, FormData>(action, {})

  useEffect(() => {
    if (state.success) router.push('/gestion/faq')
  }, [state.success, router])

  return (
    <form action={formAction} className="space-y-6 max-w-2xl">
      {state.error && (
        <div className="p-3 bg-rouge-fond text-rouge-sobre text-sm font-inter rounded-btn">
          {state.error}
        </div>
      )}

      <div className="space-y-1.5">
        <label htmlFor="question" className={labelClass}>Question</label>
        <input
          id="question"
          name="question"
          type="text"
          required
          defaultValue={defaultValues?.question}
          className={inputClass}
          placeholder="Ex : Quels sont vos horaires ?"
        />
      </div>

      <div className="space-y-1.5">
        <p className={labelClass}>Réponse</p>
        <RichTextEditor
          name="reponse"
          defaultValue={defaultValues?.reponse}
          minRows={8}
          full
        />
      </div>

      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="published"
          name="published"
          value="1"
          defaultChecked={defaultValues?.published ?? false}
          className="w-4 h-4 accent-beige-dore rounded"
        />
        <label htmlFor="published" className="text-sm font-inter text-charbon cursor-pointer">
          Publier cette question
        </label>
      </div>

      <div className="flex items-center gap-3 pt-2">
        <SubmitButton label={submitLabel} />
        <a
          href="/gestion/faq"
          className="text-sm font-inter text-gris-chaud hover:text-charbon transition-colors"
        >
          Annuler
        </a>
      </div>
    </form>
  )
}

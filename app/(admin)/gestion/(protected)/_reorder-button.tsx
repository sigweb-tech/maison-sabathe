'use client'

import { useFormStatus } from 'react-dom'

function Btn({
  disabled,
  title,
  label,
  className,
}: {
  disabled: boolean
  title: string
  label: string
  className: string
}) {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={disabled || pending}
      title={title}
      aria-busy={pending}
      className={className}
    >
      {pending ? '·' : label}
    </button>
  )
}

export function ReorderButton({
  action,
  disabled,
  title,
  label,
  className = 'w-6 h-6 flex items-center justify-center rounded text-gris-chaud hover:text-charbon hover:bg-beige-clair transition-colors disabled:opacity-20 disabled:cursor-not-allowed',
}: {
  action: () => Promise<void>
  disabled: boolean
  title: string
  label: string
  className?: string
}) {
  return (
    <form action={action}>
      <Btn disabled={disabled} title={title} label={label} className={className} />
    </form>
  )
}

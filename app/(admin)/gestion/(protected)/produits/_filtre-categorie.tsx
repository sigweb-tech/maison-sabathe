'use client'

import { useRouter, usePathname } from 'next/navigation'

type Props = {
  categories: { id: string; nom: string }[]
  selectedId: string | null
}

export function FiltreCategorie({ categories, selectedId }: Props) {
  const router = useRouter()
  const pathname = usePathname()

  return (
    <div className="flex items-center gap-2">
      <label className="text-xs font-inter font-medium text-gris-chaud uppercase tracking-wide shrink-0">
        Catégorie
      </label>
      <select
        value={selectedId ?? ''}
        onChange={(e) => {
          const val = e.target.value
          router.push(val ? `${pathname}?cat=${val}` : pathname)
        }}
        className="text-sm font-inter text-charbon bg-white border border-beige-clair rounded-btn px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-beige-dore focus:border-transparent"
      >
        <option value="">Toutes les catégories</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.nom}
          </option>
        ))}
      </select>
    </div>
  )
}

/**
 * loading.tsx — Loader admin partagé
 *
 * Affiché automatiquement par Next.js (Suspense) pendant :
 *   - la navigation entre pages admin
 *   - le rendu initial des Server Components protégés
 *
 * Le header reste visible (il est dans le layout, hors Suspense boundary).
 */
export default function AdminLoading() {
  return (
    <div className="flex flex-col items-center justify-center py-32 gap-3">
      <div className="w-7 h-7 rounded-full border-2 border-beige-clair border-t-beige-dore animate-spin" />
      <span className="text-xs font-inter text-gris-chaud">Chargement…</span>
    </div>
  )
}

/**
 * Skeleton partagé pour les pages de liste admin.
 * Importé par les loading.tsx de chaque section.
 */
export function AdminListSkeleton({
  cols = 4,
  rows = 5,
  hasButton = true,
}: {
  cols?: number
  rows?: number
  hasButton?: boolean
}) {
  return (
    <div className="animate-pulse">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <div className="h-7 w-40 bg-beige-clair rounded mb-2" />
          <div className="h-4 w-28 bg-beige-clair rounded" />
        </div>
        {hasButton && <div className="h-9 w-36 bg-beige-clair rounded-btn" />}
      </div>
      <div className="bg-white border border-beige-clair rounded-card overflow-hidden">
        <div className="bg-blanc-casse border-b border-beige-clair px-4 py-3 flex gap-6">
          {Array.from({ length: cols }).map((_, i) => (
            <div key={i} className="h-3 w-16 bg-beige-clair rounded" />
          ))}
        </div>
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="px-4 py-3.5 border-b border-beige-clair last:border-0 flex items-center gap-4"
          >
            <div className="h-9 w-9 bg-beige-clair rounded" />
            <div className="flex-1 h-4 bg-beige-clair rounded" />
            <div className="h-4 w-16 bg-beige-clair rounded hidden md:block" />
            <div className="h-4 w-12 bg-beige-clair rounded hidden sm:block" />
          </div>
        ))}
      </div>
    </div>
  )
}

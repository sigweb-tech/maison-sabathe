import Image from 'next/image'
import Link from 'next/link'
import { unstable_cache } from 'next/cache'
import type { Tables } from '@/types/database'
import { createAdminClient } from '@/lib/supabase/server'
import { DeleteCategorieButton } from './_delete-button'
import { MiseEnAvantCategorieButton } from './_mise-en-avant-button'
import { ReorderButton } from '../_reorder-button'
import { deplacerCategorie, reorderCategorieMiseEnAvant } from './actions'

type CategorieRow = Pick<
  Tables<'categories'>,
  'id' | 'nom' | 'slug' | 'image' | 'ordre' | 'mise_en_avant' | 'mise_en_avant_ordre' | 'published'
>

const getCategoriesList = unstable_cache(
  async (): Promise<CategorieRow[]> => {
    const supabase = createAdminClient()
    const { data } = await supabase
      .from('categories')
      .select('id, nom, slug, image, ordre, mise_en_avant, mise_en_avant_ordre, published')
      .is('deleted_at', null)
      .order('ordre', { ascending: true })
    return (data ?? []) as CategorieRow[]
  },
  ['admin-categories-list'],
  { revalidate: false, tags: ['admin-categories'] }
)

export default async function CategoriesAdminPage() {
  const categories = await getCategoriesList()

  const featured = [...categories]
    .filter(c => c.mise_en_avant)
    .sort((a, b) => (a.mise_en_avant_ordre ?? 99) - (b.mise_en_avant_ordre ?? 99))

  const quotaReached = featured.length >= 3

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-playfair text-2xl font-bold text-charbon">Catégories</h1>
          <p className="font-inter text-sm text-gris-chaud mt-0.5">
            {categories.length} catégorie{categories.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Link href="/gestion/categories/nouveau" className="btn-primary">
          + Ajouter
        </Link>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Section À la une — Page d'accueil                                  */}
      {/* ------------------------------------------------------------------ */}
      <div className="mb-6 bg-white border border-beige-clair rounded-card p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="font-inter text-xs font-medium text-gris-chaud uppercase tracking-wide">
            À la une — Page d&apos;accueil
          </p>
          <span className={`font-inter text-xs ${quotaReached ? 'text-beige-dore' : 'text-gris-chaud'}`}>
            {featured.length} / 3
          </span>
        </div>

        {featured.length === 0 ? (
          <p className="font-inter text-sm text-gris-chaud/60 text-center py-4">
            Aucune catégorie à la une — activez l&apos;étoile ★ dans le tableau ci-dessous.
          </p>
        ) : (
          <div className="flex gap-3 flex-wrap">
            {featured.map((cat, idx) => {
              const isFirst = idx === 0
              const isLast  = idx === featured.length - 1
              return (
                <div
                  key={cat.id}
                  className="flex-1 min-w-[140px] max-w-[200px] bg-blanc-casse border border-beige-clair rounded-card overflow-hidden"
                >
                  {/* Badge position + flèches */}
                  <div className="flex items-center justify-between px-2 py-1.5 border-b border-beige-clair bg-white">
                    <span className="font-inter text-xs font-semibold text-beige-dore">
                      {idx === 0 ? '① 1ʳᵉ position' : idx === 1 ? '② 2ᵉ position' : '③ 3ᵉ position'}
                    </span>
                    <div className="flex gap-0.5">
                      <ReorderButton
                        action={reorderCategorieMiseEnAvant.bind(null, cat.id, 'gauche')}
                        disabled={isFirst}
                        title="Reculer"
                        label="←"
                        className="w-6 h-6 flex items-center justify-center rounded text-gris-chaud hover:text-charbon hover:bg-beige-clair transition-colors disabled:opacity-20 disabled:cursor-not-allowed text-sm"
                      />
                      <ReorderButton
                        action={reorderCategorieMiseEnAvant.bind(null, cat.id, 'droite')}
                        disabled={isLast}
                        title="Avancer"
                        label="→"
                        className="w-6 h-6 flex items-center justify-center rounded text-gris-chaud hover:text-charbon hover:bg-beige-clair transition-colors disabled:opacity-20 disabled:cursor-not-allowed text-sm"
                      />
                    </div>
                  </div>

                  {/* Image */}
                  <div className="relative aspect-[4/3] bg-beige-clair">
                    {cat.image ? (
                      <Image
                        src={cat.image}
                        alt={cat.nom}
                        fill
                        sizes="200px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-[10px] text-gris-chaud/50">Pas d&apos;image</span>
                      </div>
                    )}
                  </div>

                  {/* Nom */}
                  <p className="px-2 py-2 font-inter text-xs font-medium text-charbon truncate">
                    {cat.nom}
                  </p>
                </div>
              )
            })}

            {/* Slots vides */}
            {Array.from({ length: 3 - featured.length }).map((_, i) => (
              <div
                key={`empty-${i}`}
                className="flex-1 min-w-[140px] max-w-[200px] border border-dashed border-beige-clair rounded-card flex flex-col items-center justify-center gap-1 py-6"
              >
                <span className="font-inter text-xs text-gris-chaud/40">
                  {featured.length + i + 1 === 1 ? '① Vide' : featured.length + i + 1 === 2 ? '② Vide' : '③ Vide'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Tableau des catégories                                              */}
      {/* ------------------------------------------------------------------ */}
      {categories.length === 0 ? (
        <div className="bg-white border border-beige-clair rounded-card p-8 text-center">
          <p className="font-inter text-sm text-gris-chaud">
            Aucune catégorie. Commencez par en créer une.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-beige-clair rounded-card overflow-hidden">
          <table className="w-full text-sm font-inter">
            <thead className="bg-blanc-casse border-b border-beige-clair">
              <tr>
                <th className="text-left px-3 py-3 text-xs font-medium text-gris-chaud uppercase tracking-wide w-14 hidden sm:table-cell">
                  Image
                </th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gris-chaud uppercase tracking-wide">
                  Nom
                </th>
                <th className="text-center px-3 py-3 text-xs font-medium text-gris-chaud uppercase tracking-wide">
                  À la une
                </th>
                <th className="text-center px-3 py-3 text-xs font-medium text-gris-chaud uppercase tracking-wide hidden sm:table-cell">
                  Statut
                </th>
                <th className="text-center px-3 py-3 text-xs font-medium text-gris-chaud uppercase tracking-wide hidden md:table-cell">
                  Ordre
                </th>
                <th className="text-right px-4 py-3 text-xs font-medium text-gris-chaud uppercase tracking-wide">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige-clair">
              {categories.map((cat) => {
                const monterAction    = deplacerCategorie.bind(null, cat.id, 'haut')
                const descendreAction = deplacerCategorie.bind(null, cat.id, 'bas')
                const isFirst = cat.id === categories[0].id
                const isLast  = cat.id === categories[categories.length - 1].id

                return (
                  <tr key={cat.id} className="hover:bg-blanc-casse transition-colors">

                    {/* Miniature */}
                    <td className="px-3 py-2 hidden sm:table-cell">
                      <div className="relative w-12 h-9 rounded overflow-hidden bg-beige-clair shrink-0">
                        {cat.image ? (
                          <Image
                            src={cat.image}
                            alt={cat.nom}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <span className="text-[9px] text-gris-chaud leading-tight text-center">Pas<br/>d&apos;img</span>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Nom */}
                    <td className="px-4 py-3 font-medium text-charbon">
                      <span>{cat.nom}</span>
                      {cat.mise_en_avant && cat.mise_en_avant_ordre != null && (
                        <span className="ml-2 text-[10px] font-inter font-normal text-beige-dore">
                          pos. {cat.mise_en_avant_ordre}
                        </span>
                      )}
                    </td>

                    {/* Mise en avant */}
                    <td className="px-3 py-3 text-center">
                      <MiseEnAvantCategorieButton
                        id={cat.id}
                        miseEnAvant={cat.mise_en_avant}
                        quotaReached={quotaReached}
                      />
                    </td>

                    {/* Statut */}
                    <td className="px-3 py-3 text-center hidden sm:table-cell">
                      <span className={`text-xs font-inter ${cat.published ? 'text-vert-ok' : 'text-gris-chaud'}`}>
                        {cat.published ? 'Publié' : 'Brouillon'}
                      </span>
                    </td>

                    {/* Ordre — boutons haut / bas */}
                    <td className="px-3 py-3 text-center hidden md:table-cell">
                      <div className="flex items-center justify-center gap-1">
                        <ReorderButton action={monterAction}    disabled={isFirst} title="Monter"    label="↑" />
                        <ReorderButton action={descendreAction} disabled={isLast}  title="Descendre" label="↓" />
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <Link
                          href={`/gestion/categories/${cat.id}/modifier`}
                          className="text-xs font-inter text-beige-dore hover:text-beige-dore-hover transition-colors"
                        >
                          Modifier
                        </Link>
                        <DeleteCategorieButton id={cat.id} nom={cat.nom} />
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}

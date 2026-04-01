import Image from 'next/image'
import { unstable_cache } from 'next/cache'
import type { Tables } from '@/types/database'
import { createAdminClient } from '@/lib/supabase/server'
import { deplacerLotPerenne, reorderLotPerenneMiseEnAvant } from './actions'
import { MiseEnAvantLotPereenneButton } from './_mise-en-avant-button'
import { DeleteLotPereenneButton } from './_delete-button'
import { ReorderButton } from '../_reorder-button'

type LotPereenneRow = Pick<
  Tables<'lots_perennes'>,
  'id' | 'nom' | 'slug' | 'prix_min' | 'prix_max' | 'mise_en_avant' | 'mise_en_avant_ordre' | 'published' | 'en_stock' | 'ordre'
> & { images: Array<{ url: string; legende: string }> | null }

const getLotsPereennesList = unstable_cache(
  async (): Promise<LotPereenneRow[]> => {
    const supabase = createAdminClient()
    const { data } = await supabase
      .from('lots_perennes')
      .select('id, nom, slug, prix_min, prix_max, mise_en_avant, mise_en_avant_ordre, published, en_stock, ordre, images')
      .is('deleted_at', null)
      .order('ordre', { ascending: true })
      .order('id',    { ascending: true })
    return (data ?? []) as LotPereenneRow[]
  },
  ['admin-lots-perennes-list'],
  { revalidate: false, tags: ['admin-lots-perennes'] }
)

export default async function LotsPerennesAdminPage() {
  const lots = await getLotsPereennesList()

  const featured = [...lots]
    .filter(l => l.mise_en_avant)
    .sort((a, b) => (a.mise_en_avant_ordre ?? 99) - (b.mise_en_avant_ordre ?? 99))

  const quotaReached = featured.length >= 3

  return (
    <>
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="font-playfair text-2xl font-bold text-charbon">Lots du quotidien</h1>
          <p className="font-inter text-sm text-gris-chaud mt-0.5">
            {lots.length} lot{lots.length !== 1 ? 's' : ''}
          </p>
        </div>
        <a href="/gestion/lots-perennes/new" className="btn-primary shrink-0">
          + Nouveau lot
        </a>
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
            Aucun lot à la une — activez l&apos;étoile ★ dans le tableau ci-dessous.
          </p>
        ) : (
          <div className="flex gap-3 flex-wrap">
            {featured.map((lot, idx) => {
              const imageUrl = lot.images?.[0]?.url ?? null
              const isFirst  = idx === 0
              const isLast   = idx === featured.length - 1
              return (
                <div
                  key={lot.id}
                  className="flex-1 min-w-[140px] max-w-[200px] bg-blanc-casse border border-beige-clair rounded-card overflow-hidden"
                >
                  {/* Badge position + flèches */}
                  <div className="flex items-center justify-between px-2 py-1.5 border-b border-beige-clair bg-white">
                    <span className="font-inter text-xs font-semibold text-beige-dore">
                      {idx === 0 ? '① 1ʳᵉ position' : idx === 1 ? '② 2ᵉ position' : '③ 3ᵉ position'}
                    </span>
                    <div className="flex gap-0.5">
                      <ReorderButton
                        action={reorderLotPerenneMiseEnAvant.bind(null, lot.id, 'gauche')}
                        disabled={isFirst}
                        title="Reculer"
                        label="←"
                        className="w-6 h-6 flex items-center justify-center rounded text-gris-chaud hover:text-charbon hover:bg-beige-clair transition-colors disabled:opacity-20 disabled:cursor-not-allowed text-sm"
                      />
                      <ReorderButton
                        action={reorderLotPerenneMiseEnAvant.bind(null, lot.id, 'droite')}
                        disabled={isLast}
                        title="Avancer"
                        label="→"
                        className="w-6 h-6 flex items-center justify-center rounded text-gris-chaud hover:text-charbon hover:bg-beige-clair transition-colors disabled:opacity-20 disabled:cursor-not-allowed text-sm"
                      />
                    </div>
                  </div>

                  {/* Image */}
                  <div className="relative aspect-[4/3] bg-beige-clair">
                    {imageUrl ? (
                      <Image
                        src={imageUrl}
                        alt={lot.nom}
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
                    {lot.nom}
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
      {/* Tableau des lots                                                    */}
      {/* ------------------------------------------------------------------ */}
      {lots.length === 0 ? (
        <div className="bg-white border border-beige-clair rounded-card p-8 text-center">
          <p className="font-inter text-sm text-gris-chaud mb-4">Aucun lot pérenne.</p>
          <a href="/gestion/lots-perennes/new" className="btn-primary text-sm">
            Créer le premier lot
          </a>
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
                <th className="text-left px-4 py-3 text-xs font-medium text-gris-chaud uppercase tracking-wide hidden md:table-cell">
                  Prix
                </th>
                <th className="text-center px-3 py-3 text-xs font-medium text-gris-chaud uppercase tracking-wide hidden sm:table-cell">
                  Stock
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
              {lots.map((lot, index) => {
                const imageUrl = lot.images?.[0]?.url ?? null
                const isFirst  = index === 0
                const isLast   = index === lots.length - 1

                return (
                  <tr key={lot.id} className="hover:bg-blanc-casse transition-colors">

                    {/* Miniature */}
                    <td className="px-3 py-2 hidden sm:table-cell">
                      {imageUrl ? (
                        <div className="relative w-12 h-9 rounded overflow-hidden bg-beige-clair shrink-0">
                          <Image
                            src={imageUrl}
                            alt={lot.nom}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <div className="w-12 h-9 rounded bg-beige-clair flex items-center justify-center shrink-0">
                          <span className="text-[9px] text-gris-chaud leading-tight text-center">Pas<br/>d&apos;img</span>
                        </div>
                      )}
                    </td>

                    {/* Nom + position à la une */}
                    <td className="px-4 py-3 font-medium text-charbon">
                      <span>{lot.nom}</span>
                      {lot.mise_en_avant && lot.mise_en_avant_ordre != null && (
                        <span className="ml-2 text-[10px] font-inter font-normal text-beige-dore">
                          pos. {lot.mise_en_avant_ordre}
                        </span>
                      )}
                    </td>

                    {/* Prix */}
                    <td className="px-4 py-3 text-gris-chaud text-xs hidden md:table-cell">
                      {lot.prix_min !== null
                        ? `${lot.prix_min} €${lot.prix_max && lot.prix_max !== lot.prix_min ? ` – ${lot.prix_max} €` : ''}`
                        : '—'}
                    </td>

                    {/* Stock */}
                    <td className="px-3 py-3 text-center hidden sm:table-cell">
                      <span className={`text-xs font-inter ${lot.en_stock ? 'text-vert-ok' : 'text-rouge-sobre'}`}>
                        {lot.en_stock ? 'En stock' : 'Rupture'}
                      </span>
                    </td>

                    {/* À la une */}
                    <td className="px-3 py-3 text-center">
                      <MiseEnAvantLotPereenneButton
                        id={lot.id}
                        miseEnAvant={lot.mise_en_avant}
                        quotaReached={quotaReached}
                      />
                    </td>

                    {/* Statut */}
                    <td className="px-3 py-3 text-center hidden sm:table-cell">
                      <span className={`text-xs font-inter ${lot.published ? 'text-vert-ok' : 'text-gris-chaud'}`}>
                        {lot.published ? 'Publié' : 'Brouillon'}
                      </span>
                    </td>

                    {/* Ordre — boutons haut / bas */}
                    <td className="px-3 py-3 text-center hidden md:table-cell">
                      <div className="flex items-center justify-center gap-1">
                        <ReorderButton action={deplacerLotPerenne.bind(null, lot.id, 'haut')} disabled={isFirst} title="Monter"    label="↑" />
                        <ReorderButton action={deplacerLotPerenne.bind(null, lot.id, 'bas')}  disabled={isLast}  title="Descendre" label="↓" />
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <a
                          href={`/gestion/lots-perennes/${lot.id}/edit`}
                          className="text-xs font-inter text-beige-dore hover:text-beige-dore-hover transition-colors"
                        >
                          Modifier
                        </a>
                        <DeleteLotPereenneButton id={lot.id} nom={lot.nom} />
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

import Image from 'next/image'
import Link from 'next/link'
import { unstable_cache } from 'next/cache'
import type { Tables, ImageGalerie } from '@/types/database'
import { createAdminClient } from '@/lib/supabase/server'
import { toggleLotSaisonPublished, deplacerLotSaison } from './actions'
import { DeleteLotSaisonButton } from './_delete-button'
import { ReorderButton } from '../_reorder-button'

type LotRow = Pick<
  Tables<'lots_saison'>,
  'id' | 'nom' | 'slug' | 'prix_min' | 'prix_max' | 'published' | 'en_stock' | 'ordre' | 'created_at'
> & { images: ImageGalerie[] | null }

const getLotsSaisonsList = unstable_cache(
  async (): Promise<LotRow[]> => {
    const supabase = createAdminClient()
    const { data } = await supabase
      .from('lots_saison')
      .select('id, nom, slug, prix_min, prix_max, published, en_stock, ordre, images, created_at')
      .is('deleted_at', null)
      .order('ordre', { ascending: true })
    return (data ?? []) as LotRow[]
  },
  ['admin-lots-saisons-list'],
  { revalidate: false, tags: ['admin-lots-saisons'] }
)

export default async function LotsSaisonsAdminPage() {
  const lots = await getLotsSaisonsList()

  return (
    <>
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="font-playfair text-2xl font-bold text-charbon">Lots de saison</h1>
          <p className="font-inter text-sm text-gris-chaud mt-0.5">
            {lots.length} lot{lots.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Link href="/gestion/lots-saisons/nouveau" className="btn-primary shrink-0">
          + Nouveau lot
        </Link>
      </div>

      {lots.length === 0 ? (
        <div className="bg-white border border-beige-clair rounded-card p-8 text-center">
          <p className="font-inter text-sm text-gris-chaud mb-4">Aucun lot de saison.</p>
          <Link href="/gestion/lots-saisons/nouveau" className="btn-primary text-sm">
            Créer le premier lot
          </Link>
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
                const statut   = lot.published
                  ? { label: 'Publié',   color: 'text-vert-ok'    }
                  : { label: 'Brouillon', color: 'text-gris-chaud' }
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

                    {/* Nom */}
                    <td className="px-4 py-3 font-medium text-charbon">
                      {lot.nom}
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

                    {/* Statut */}
                    <td className="px-3 py-3 text-center hidden sm:table-cell">
                      <form action={toggleLotSaisonPublished.bind(null, lot.id, !lot.published)}>
                        <button
                          type="submit"
                          title={lot.published ? 'Cliquer pour dépublier' : 'Cliquer pour publier'}
                          className={`text-xs font-inter transition-colors hover:opacity-70 ${statut.color}`}
                        >
                          {statut.label}
                        </button>
                      </form>
                    </td>

                    {/* Ordre — boutons haut / bas */}
                    <td className="px-3 py-3 text-center hidden md:table-cell">
                      <div className="flex items-center justify-center gap-1">
                        <ReorderButton action={deplacerLotSaison.bind(null, lot.id, 'haut')} disabled={isFirst} title="Monter"    label="↑" />
                        <ReorderButton action={deplacerLotSaison.bind(null, lot.id, 'bas')}  disabled={isLast}  title="Descendre" label="↓" />
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <Link
                          href={`/gestion/lots-saisons/${lot.id}/modifier`}
                          className="text-xs font-inter text-beige-dore hover:text-beige-dore-hover transition-colors"
                        >
                          Modifier
                        </Link>
                        <DeleteLotSaisonButton id={lot.id} nom={lot.nom} />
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

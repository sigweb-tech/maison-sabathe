import Image from 'next/image'
import Link from 'next/link'
import { unstable_cache } from 'next/cache'
import type { Tables, ImageGalerie } from '@/types/database'
import { createAdminClient } from '@/lib/supabase/server'
import { toggleLotFlashPublished } from './actions'
import { DeleteLotFlashButton } from './_delete-button'

type LotRow = Pick<
  Tables<'lots_flash'>,
  'id' | 'nom' | 'slug' | 'prix_min' | 'prix_max' | 'published' | 'en_stock' | 'created_at'
> & {
  images: ImageGalerie[] | null
}

const getLotsFlashList = unstable_cache(
  async (): Promise<LotRow[]> => {
    const supabase = createAdminClient()
    const { data } = await supabase
      .from('lots_flash')
      .select('id, nom, slug, prix_min, prix_max, published, en_stock, images, created_at')
      .is('deleted_at', null)
      .order('nom', { ascending: true })
    return (data ?? []) as LotRow[]
  },
  ['admin-lots-flash-list'],
  { revalidate: false, tags: ['admin-lots-flash'] }
)

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function LotsFlashAdminPage() {
  const lots = await getLotsFlashList()

  return (
    <>
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="font-playfair text-2xl font-bold text-charbon">Lots flash</h1>
          <p className="font-inter text-sm text-gris-chaud mt-0.5">
            {lots.length} lot{lots.length !== 1 ? 's' : ''} dans la bibliothèque
          </p>
        </div>
        <Link href="/gestion/lots-flash/nouveau" className="btn-primary shrink-0">
          + Nouveau lot flash
        </Link>
      </div>

      {lots.length === 0 ? (
        <div className="bg-white border border-beige-clair rounded-card p-8 text-center">
          <p className="font-inter text-sm text-gris-chaud mb-4">Aucun lot flash.</p>
          <Link href="/gestion/lots-flash/nouveau" className="btn-primary text-sm">
            Créer le premier lot flash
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
                <th className="text-center px-3 py-3 text-xs font-medium text-gris-chaud uppercase tracking-wide">
                  Statut
                </th>
                <th className="text-right px-4 py-3 text-xs font-medium text-gris-chaud uppercase tracking-wide">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige-clair">
              {lots.map((lot) => {
                const imageUrl = lot.images?.[0]?.url ?? null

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
                    <td className="px-3 py-3 text-center">
                      <form action={toggleLotFlashPublished.bind(null, lot.id, !lot.published)}>
                        <button
                          type="submit"
                          title={lot.published ? 'Cliquer pour dépublier' : 'Cliquer pour publier'}
                          className={`text-xs font-inter transition-colors hover:opacity-70 ${lot.published ? 'text-vert-ok' : 'text-gris-chaud'}`}
                        >
                          {lot.published ? 'Publié' : 'Brouillon'}
                        </button>
                      </form>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <Link
                          href={`/gestion/lots-flash/${lot.id}/modifier`}
                          className="text-xs font-inter text-beige-dore hover:text-beige-dore-hover transition-colors"
                        >
                          Modifier
                        </Link>
                        <DeleteLotFlashButton id={lot.id} nom={lot.nom} />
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

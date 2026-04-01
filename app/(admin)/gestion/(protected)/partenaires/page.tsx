import { unstable_cache } from 'next/cache'
import { createAdminClient, createClient } from '@/lib/supabase/server'
import { deplacerPartenaire } from './actions'
import { DeletePartenaireButton } from './_delete-button'
import { PublishPartenaireButton } from './_publish-button'
import { PartenairesHeroForm } from './_hero-form'
import { ReorderButton } from '../_reorder-button'

type PartenaireRow = {
  id: string
  nom: string
  published: boolean
  ordre: number
  image: string
}

const getPartenaires = unstable_cache(
  async (): Promise<PartenaireRow[]> => {
    const supabase = createAdminClient()
    const { data } = await supabase
      .from('partenaires')
      .select('id, nom, published, ordre, image')
      .is('deleted_at', null)
      .order('ordre', { ascending: true })
    return (data ?? []) as PartenaireRow[]
  },
  ['admin-partenaires-list'],
  { revalidate: false, tags: ['admin-partenaires'] }
)

async function getHeroImageUrl(): Promise<string> {
  const supabase = createClient()
  const { data } = await supabase
    .from('parametres')
    .select('valeur')
    .eq('cle', 'partenaires_hero_image')
    .single()
  return data?.valeur ?? ''
}

export default async function PartenairesAdminPage() {
  const [items, heroImageUrl] = await Promise.all([getPartenaires(), getHeroImageUrl()])

  return (
    <>
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="font-playfair text-2xl font-bold text-charbon">Partenaires</h1>
          <p className="font-inter text-sm text-gris-chaud mt-0.5">
            {items.length} partenaire{items.length !== 1 ? 's' : ''}
            {' · '}
            {items.filter(i => i.published).length} publié{items.filter(i => i.published).length !== 1 ? 's' : ''}
          </p>
        </div>
        <a href="/gestion/partenaires/new" className="btn-primary shrink-0">
          + Nouveau partenaire
        </a>
      </div>

      {/* Image hero */}
      <PartenairesHeroForm currentImageUrl={heroImageUrl} />

      {/* Liste */}
      {items.length === 0 ? (
        <div className="bg-white border border-beige-clair rounded-card p-8 text-center">
          <p className="font-inter text-sm text-gris-chaud mb-4">Aucun partenaire pour l&apos;instant.</p>
          <a href="/gestion/partenaires/new" className="btn-primary text-sm">
            Créer le premier partenaire
          </a>
        </div>
      ) : (
        <div className="bg-white border border-beige-clair rounded-card overflow-hidden">
          <table className="w-full text-sm font-inter">
            <thead className="bg-blanc-casse border-b border-beige-clair">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-gris-chaud uppercase tracking-wide">
                  Nom
                </th>
                <th className="text-center px-3 py-3 text-xs font-medium text-gris-chaud uppercase tracking-wide">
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
              {items.map((item, index) => {
                const isFirst = index === 0
                const isLast  = index === items.length - 1
                return (
                  <tr key={item.id} className="hover:bg-blanc-casse transition-colors">
                    <td className="px-4 py-3 text-charbon font-medium">
                      <span className="line-clamp-1">{item.nom}</span>
                    </td>
                    <td className="px-3 py-3 text-center">
                      <PublishPartenaireButton id={item.id} published={item.published} />
                    </td>
                    <td className="px-3 py-3 text-center hidden md:table-cell">
                      <div className="flex items-center justify-center gap-1">
                        <ReorderButton action={deplacerPartenaire.bind(null, item.id, 'haut')} disabled={isFirst} title="Monter"    label="↑" />
                        <ReorderButton action={deplacerPartenaire.bind(null, item.id, 'bas')}  disabled={isLast}  title="Descendre" label="↓" />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <a
                          href={`/gestion/partenaires/${item.id}/edit`}
                          className="text-xs font-inter text-beige-dore hover:text-beige-dore-hover transition-colors"
                        >
                          Modifier
                        </a>
                        <DeletePartenaireButton id={item.id} nom={item.nom} />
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

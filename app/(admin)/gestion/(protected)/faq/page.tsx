import { unstable_cache } from 'next/cache'
import { createAdminClient } from '@/lib/supabase/server'
import { deplacerFaqItem } from './actions'
import { DeleteFaqItemButton } from './_delete-button'
import { PublishFaqItemButton } from './_publish-button'
import { ReorderButton } from '../_reorder-button'

type FaqRow = { id: string; question: string; published: boolean; ordre: number }

const getFaqList = unstable_cache(
  async (): Promise<FaqRow[]> => {
    const supabase = createAdminClient()
    const { data } = await supabase
      .from('faq_items')
      .select('id, question, published, ordre')
      .is('deleted_at', null)
      .order('ordre', { ascending: true })
    return (data ?? []) as FaqRow[]
  },
  ['admin-faq-list'],
  { revalidate: false, tags: ['admin-faq'] }
)

export default async function FaqAdminPage() {
  const items = await getFaqList()

  return (
    <>
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="font-playfair text-2xl font-bold text-charbon">FAQ</h1>
          <p className="font-inter text-sm text-gris-chaud mt-0.5">
            {items.length} question{items.length !== 1 ? 's' : ''}
            {' · '}
            {items.filter(i => i.published).length} publiée{items.filter(i => i.published).length !== 1 ? 's' : ''}
          </p>
        </div>
        <a href="/gestion/faq/new" className="btn-primary shrink-0">
          + Nouvelle question
        </a>
      </div>

      {items.length === 0 ? (
        <div className="bg-white border border-beige-clair rounded-card p-8 text-center">
          <p className="font-inter text-sm text-gris-chaud mb-4">Aucune question pour l&apos;instant.</p>
          <a href="/gestion/faq/new" className="btn-primary text-sm">
            Créer la première question
          </a>
        </div>
      ) : (
        <div className="bg-white border border-beige-clair rounded-card overflow-hidden">
          <table className="w-full text-sm font-inter">
            <thead className="bg-blanc-casse border-b border-beige-clair">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-gris-chaud uppercase tracking-wide">
                  Question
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
                      <span className="line-clamp-2">{item.question}</span>
                    </td>
                    <td className="px-3 py-3 text-center">
                      <PublishFaqItemButton id={item.id} published={item.published} />
                    </td>
                    <td className="px-3 py-3 text-center hidden md:table-cell">
                      <div className="flex items-center justify-center gap-1">
                        <ReorderButton action={deplacerFaqItem.bind(null, item.id, 'haut')} disabled={isFirst} title="Monter"    label="↑" />
                        <ReorderButton action={deplacerFaqItem.bind(null, item.id, 'bas')}  disabled={isLast}  title="Descendre" label="↓" />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <a
                          href={`/gestion/faq/${item.id}/edit`}
                          className="text-xs font-inter text-beige-dore hover:text-beige-dore-hover transition-colors"
                        >
                          Modifier
                        </a>
                        <DeleteFaqItemButton id={item.id} question={item.question} />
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

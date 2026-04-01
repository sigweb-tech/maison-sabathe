import Image from 'next/image'
import Link from 'next/link'
import type { Tables } from '@/types/database'
import { createClient } from '@/lib/supabase/server'
import { toggleProduitPublished, deplacerProduit } from './actions'
import { DeleteProduitButton } from './_delete-button'
import { FiltreCategorie } from './_filtre-categorie'
import { ReorderButton } from '../_reorder-button'

const PER_PAGE = 40

type ProduitRow = Pick<
  Tables<'produits'>,
  'id' | 'nom' | 'slug' | 'categorie_id' | 'ordre' | 'published' | 'en_stock' | 'prix_min' | 'prix_max' | 'image'
> & {
  categories: Pick<Tables<'categories'>, 'nom'> | null
}

type Props = {
  searchParams: { cat?: string; page?: string }
}

export default async function ProduitsAdminPage({ searchParams }: Props) {
  const selectedCatId = searchParams.cat ?? null
  const currentPage  = Math.max(1, parseInt(searchParams.page ?? '1', 10) || 1)
  const supabase = createClient()

  // Catégories pour le filtre
  const { data: categoriesData } = await supabase
    .from('categories')
    .select('id, nom')
    .is('deleted_at', null)
    .order('ordre', { ascending: true })
  const categories = categoriesData ?? []

  // Produits — deux modes :
  // • Catégorie sélectionnée : tous les produits (réordonnancement activé, pas de pagination)
  // • Vue globale          : paginé PER_PAGE par page
  const baseSelect = 'id, nom, slug, categorie_id, ordre, published, en_stock, prix_min, prix_max, image, categories(nom)'

  let produits: ProduitRow[] = []
  let totalCount = 0

  if (selectedCatId) {
    // Vue filtrée — charge tout pour permettre le réordonnancement
    const { data } = await supabase
      .from('produits')
      .select(baseSelect)
      .eq('categorie_id', selectedCatId)
      .is('deleted_at', null)
      .order('ordre', { ascending: true })
      .order('id',    { ascending: true })
    produits   = (data ?? []) as unknown as ProduitRow[]
    totalCount = produits.length
  } else {
    // Vue globale paginée
    const from = (currentPage - 1) * PER_PAGE
    const to   = from + PER_PAGE - 1
    const { data, count } = await supabase
      .from('produits')
      .select(baseSelect, { count: 'exact' })
      .is('deleted_at', null)
      .order('categorie_id', { ascending: true })
      .order('ordre',        { ascending: true })
      .order('id',           { ascending: true })
      .range(from, to)
    produits   = (data ?? []) as unknown as ProduitRow[]
    totalCount = count ?? 0
  }

  const totalPages = selectedCatId ? 1 : Math.max(1, Math.ceil(totalCount / PER_PAGE))

  // Premier / dernier par catégorie (pour les boutons ↑/↓, uniquement vue filtrée)
  const catBounds = new Map<string, { first: string; last: string }>()
  for (const p of produits) {
    const key = p.categorie_id
    if (!catBounds.has(key)) {
      catBounds.set(key, { first: p.id, last: p.id })
    } else {
      catBounds.get(key)!.last = p.id
    }
  }

  const selectedCatNom = selectedCatId
    ? categories.find((c) => c.id === selectedCatId)?.nom
    : null

  // Les boutons de réordonnancement ne sont actifs que sur une catégorie filtrée
  const showOrdre = !!selectedCatId

  // Liens de pagination (vue globale uniquement)
  const pageHref = (p: number) => `/gestion/produits?page=${p}`
  const hasPrev  = !selectedCatId && currentPage > 1
  const hasNext  = !selectedCatId && currentPage < totalPages

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-playfair text-2xl font-bold text-charbon">Produits</h1>
          <p className="font-inter text-sm text-gris-chaud mt-0.5">
            {totalCount} produit{totalCount !== 1 ? 's' : ''}
            {selectedCatNom && <span> · {selectedCatNom}</span>}
            {!selectedCatId && totalPages > 1 && (
              <span> · page {currentPage}/{totalPages}</span>
            )}
          </p>
        </div>
        <Link href="/gestion/produits/nouveau" className="btn-primary">
          + Ajouter
        </Link>
      </div>

      {/* Filtre par catégorie */}
      <div className="mb-5">
        <FiltreCategorie categories={categories} selectedId={selectedCatId} />
      </div>

      {produits.length === 0 ? (
        <div className="bg-white border border-beige-clair rounded-card p-8 text-center">
          <p className="font-inter text-sm text-gris-chaud">
            {selectedCatId
              ? 'Aucun produit dans cette catégorie.'
              : 'Aucun produit. Commencez par en créer un.'}
          </p>
        </div>
      ) : (
        <div className="bg-white border border-beige-clair rounded-card overflow-hidden">
          {!showOrdre && (
            <p className="px-4 py-2.5 text-xs font-inter text-gris-chaud bg-blanc-casse border-b border-beige-clair">
              Sélectionnez une catégorie pour réordonner les produits.
            </p>
          )}
          <table className="w-full text-sm font-inter">
            <thead className="bg-blanc-casse border-b border-beige-clair">
              <tr>
                <th className="text-left px-3 py-3 text-xs font-medium text-gris-chaud uppercase tracking-wide w-14 hidden sm:table-cell">
                  Image
                </th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gris-chaud uppercase tracking-wide">
                  Nom
                </th>
                {!selectedCatId && (
                  <th className="text-left px-4 py-3 text-xs font-medium text-gris-chaud uppercase tracking-wide hidden md:table-cell">
                    Catégorie
                  </th>
                )}
                <th className="text-left px-4 py-3 text-xs font-medium text-gris-chaud uppercase tracking-wide hidden md:table-cell">
                  Prix
                </th>
                <th className="text-center px-3 py-3 text-xs font-medium text-gris-chaud uppercase tracking-wide hidden sm:table-cell">
                  Stock
                </th>
                <th className="text-center px-3 py-3 text-xs font-medium text-gris-chaud uppercase tracking-wide hidden sm:table-cell">
                  Statut
                </th>
                {showOrdre && (
                  <th className="text-center px-3 py-3 text-xs font-medium text-gris-chaud uppercase tracking-wide hidden md:table-cell">
                    Ordre
                  </th>
                )}
                <th className="text-right px-4 py-3 text-xs font-medium text-gris-chaud uppercase tracking-wide">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige-clair">
              {produits.map((p) => {
                const bounds = catBounds.get(p.categorie_id) ?? { first: p.id, last: p.id }
                const isFirst = bounds.first === p.id
                const isLast  = bounds.last === p.id
                const monterAction    = deplacerProduit.bind(null, p.id, 'haut')
                const descendreAction = deplacerProduit.bind(null, p.id, 'bas')

                return (
                  <tr key={p.id} className="hover:bg-blanc-casse transition-colors">

                    {/* Miniature */}
                    <td className="px-3 py-2 hidden sm:table-cell">
                      <div className="relative w-12 h-9 rounded overflow-hidden bg-beige-clair shrink-0">
                        {p.image ? (
                          <Image
                            src={p.image}
                            alt={p.nom}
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
                      {p.nom}
                    </td>

                    {/* Catégorie (vue globale uniquement) */}
                    {!selectedCatId && (
                      <td className="px-4 py-3 text-gris-chaud text-xs hidden md:table-cell">
                        {p.categories?.nom ?? '—'}
                      </td>
                    )}

                    {/* Prix */}
                    <td className="px-4 py-3 text-gris-chaud text-xs hidden md:table-cell">
                      {p.prix_min != null && p.prix_max != null
                        ? p.prix_min === p.prix_max
                          ? `${p.prix_min} €`
                          : `${p.prix_min} – ${p.prix_max} €`
                        : p.prix_min != null
                        ? `dès ${p.prix_min} €`
                        : p.prix_max != null
                        ? `jusqu'à ${p.prix_max} €`
                        : '—'}
                    </td>

                    {/* Stock */}
                    <td className="px-3 py-3 text-center hidden sm:table-cell">
                      <span className={`text-xs font-inter ${p.en_stock ? 'text-vert-ok' : 'text-rouge-sobre'}`}>
                        {p.en_stock ? 'En stock' : 'Rupture'}
                      </span>
                    </td>

                    {/* Statut */}
                    <td className="px-3 py-3 text-center hidden sm:table-cell">
                      <form action={toggleProduitPublished.bind(null, p.id, !p.published)}>
                        <button
                          type="submit"
                          title={p.published ? 'Cliquer pour dépublier' : 'Cliquer pour publier'}
                          className={`text-xs font-inter transition-colors hover:opacity-70 ${
                            p.published ? 'text-vert-ok' : 'text-gris-chaud'
                          }`}
                        >
                          {p.published ? 'Publié' : 'Brouillon'}
                        </button>
                      </form>
                    </td>

                    {/* Ordre — boutons ↑/↓ (vue filtrée uniquement) */}
                    {showOrdre && (
                      <td className="px-3 py-3 text-center hidden md:table-cell">
                        <div className="flex items-center justify-center gap-1">
                          <ReorderButton action={monterAction}    disabled={isFirst} title="Monter"    label="↑" />
                          <ReorderButton action={descendreAction} disabled={isLast}  title="Descendre" label="↓" />
                        </div>
                      </td>
                    )}

                    {/* Actions */}
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <Link
                          href={`/gestion/produits/${p.id}/modifier`}
                          className="text-xs font-inter text-beige-dore hover:text-beige-dore-hover transition-colors"
                        >
                          Modifier
                        </Link>
                        <DeleteProduitButton id={p.id} nom={p.nom} />
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination — vue globale uniquement */}
      {!selectedCatId && totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <span className="text-xs font-inter text-gris-chaud">
            {Math.min((currentPage - 1) * PER_PAGE + 1, totalCount)}–{Math.min(currentPage * PER_PAGE, totalCount)} sur {totalCount}
          </span>
          <div className="flex items-center gap-2">
            {hasPrev ? (
              <Link
                href={pageHref(currentPage - 1)}
                className="px-3 py-1.5 text-xs font-inter border border-beige-clair rounded-btn text-charbon bg-white hover:bg-blanc-casse transition-colors"
              >
                ← Précédent
              </Link>
            ) : (
              <span className="px-3 py-1.5 text-xs font-inter border border-beige-clair rounded-btn text-gris-chaud/40 bg-white cursor-not-allowed">
                ← Précédent
              </span>
            )}
            {hasNext ? (
              <Link
                href={pageHref(currentPage + 1)}
                className="px-3 py-1.5 text-xs font-inter border border-beige-clair rounded-btn text-charbon bg-white hover:bg-blanc-casse transition-colors"
              >
                Suivant →
              </Link>
            ) : (
              <span className="px-3 py-1.5 text-xs font-inter border border-beige-clair rounded-btn text-gris-chaud/40 bg-white cursor-not-allowed">
                Suivant →
              </span>
            )}
          </div>
        </div>
      )}
    </>
  )
}

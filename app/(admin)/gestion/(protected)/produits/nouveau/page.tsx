import type { Tables } from '@/types/database'
import { createClient } from '@/lib/supabase/server'
import { ProduitForm } from '../_form'
import { createProduit } from '../actions'

export default async function NouveauProduitPage() {
  const supabase = createClient()

  const { data } = await supabase
    .from('categories')
    .select('id, nom')
    .is('deleted_at', null)
    .order('ordre', { ascending: true })

  const categories: Pick<Tables<'categories'>, 'id' | 'nom'>[] = data ?? []

  return (
    <>
      <div className="mb-6">
        <a
          href="/gestion/produits"
          className="text-xs font-inter text-gris-chaud hover:text-charbon transition-colors"
        >
          ← Produits
        </a>
        <h1 className="font-playfair text-2xl font-bold text-charbon mt-2">
          Nouveau produit
        </h1>
      </div>

      <div className="bg-white border border-beige-clair rounded-card p-6">
        <ProduitForm
          action={createProduit}
          categories={categories}
          submitLabel="Créer le produit"
        />
      </div>
    </>
  )
}

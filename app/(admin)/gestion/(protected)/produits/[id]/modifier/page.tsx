import { notFound } from 'next/navigation'
import type { Tables, Caracteristique, OptionProduit, TypePrix } from '@/types/database'
import { createClient } from '@/lib/supabase/server'
import { ProduitForm } from '../../_form'
import { updateProduit } from '../../actions'

type Props = {
  params: { id: string }
}

export default async function ModifierProduitPage({ params }: Props) {
  const supabase = createClient()

  const [{ data: produitData }, { data: categoriesData }] = await Promise.all([
    supabase
      .from('produits')
      .select(
        'id, nom, categorie_id, phrase_accroche, description, type_prix, prix_min, prix_max, caracteristiques, informations, options, image, published, en_stock'
      )
      .eq('id', params.id)
      .is('deleted_at', null)
      .single(),
    supabase
      .from('categories')
      .select('id, nom')
      .is('deleted_at', null)
      .order('ordre', { ascending: true }),
  ])

  const produit: Pick<
    Tables<'produits'>,
    | 'id'
    | 'nom'
    | 'categorie_id'
    | 'phrase_accroche'
    | 'description'
    | 'type_prix'
    | 'prix_min'
    | 'prix_max'
    | 'caracteristiques'
    | 'informations'
    | 'options'
    | 'image'
    | 'published'
    | 'en_stock'
  > | null = produitData as Pick<
    Tables<'produits'>,
    | 'id'
    | 'nom'
    | 'categorie_id'
    | 'phrase_accroche'
    | 'description'
    | 'type_prix'
    | 'prix_min'
    | 'prix_max'
    | 'caracteristiques'
    | 'informations'
    | 'options'
    | 'image'
    | 'published'
    | 'en_stock'
  > | null

  if (!produit) notFound()

  const categories: Pick<Tables<'categories'>, 'id' | 'nom'>[] = categoriesData ?? []

  const boundUpdate = updateProduit.bind(null, produit.id)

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
          Modifier — {produit.nom}
        </h1>
      </div>

      <div className="bg-white border border-beige-clair rounded-card p-6">
        <ProduitForm
          action={boundUpdate}
          categories={categories}
          productId={produit.id}
          defaultValues={{
            nom: produit.nom,
            categorie_id: produit.categorie_id,
            phrase_accroche: produit.phrase_accroche,
            description: produit.description,
            type_prix: produit.type_prix as TypePrix | undefined,
            prix_min: produit.prix_min,
            prix_max: produit.prix_max,
            caracteristiques: produit.caracteristiques as Caracteristique[] | null,
            informations: produit.informations as string[] | null,
            options: produit.options as OptionProduit[] | null,
            image: produit.image,
            published: produit.published,
            en_stock: produit.en_stock,
          }}
          submitLabel="Enregistrer les modifications"
        />
      </div>
    </>
  )
}

import { notFound } from 'next/navigation'
import type { Tables } from '@/types/database'
import { createClient } from '@/lib/supabase/server'
import { CategorieForm } from '../../_form'
import { updateCategorie } from '../../actions'

type Props = {
  params: { id: string }
}

export default async function ModifierCatégoriePage({ params }: Props) {
  const supabase = createClient()

  const { data } = await supabase
    .from('categories')
    .select('id, nom, slug, phrase_accroche, image, published')
    .eq('id', params.id)
    .is('deleted_at', null)
    .single()

  const categorie: Pick<
    Tables<'categories'>,
    'id' | 'nom' | 'slug' | 'phrase_accroche' | 'image' | 'published'
  > | null = data

  if (!categorie) notFound()

  const boundUpdate = updateCategorie.bind(null, categorie.id)

  return (
    <>
      <div className="mb-6">
        <a
          href="/gestion/categories"
          className="text-xs font-inter text-gris-chaud hover:text-charbon transition-colors"
        >
          ← Catégories
        </a>
        <h1 className="font-playfair text-2xl font-bold text-charbon mt-2">
          Modifier — {categorie.nom}
        </h1>
      </div>

      <div className="bg-white border border-beige-clair rounded-card p-6">
        <CategorieForm
          action={boundUpdate}
          categorieId={categorie.id}
          defaultValues={{
            nom:             categorie.nom,
            slug:            categorie.slug,
            phrase_accroche: categorie.phrase_accroche,
            image:           categorie.image,
            published:       categorie.published,
          }}
          submitLabel="Enregistrer les modifications"
        />
      </div>
    </>
  )
}

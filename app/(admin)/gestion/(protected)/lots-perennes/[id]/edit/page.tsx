import { notFound } from 'next/navigation'
import type { Tables, Caracteristique, OptionProduit, ImageGalerie } from '@/types/database'
import { createClient } from '@/lib/supabase/server'
import { LotPereenneForm } from '../../_form'
import { updateLotPerenne } from '../../actions'
import { ImageGallery } from '../../_image-gallery'

type Props = {
  params: { id: string }
}

export default async function ModifierLotPerennePage({ params }: Props) {
  const supabase = createClient()

  const { data: lot } = await supabase
    .from('lots_perennes')
    .select(
      'id, nom, slug, phrase_accroche, description, composition, prix_min, prix_max, caracteristiques, informations, options, images, en_stock, mise_en_avant, ordre, published'
    )
    .eq('id', params.id)
    .is('deleted_at', null)
    .single()

  if (!lot) notFound()

  const typedLot: Pick<
    Tables<'lots_perennes'>,
    | 'id'
    | 'nom'
    | 'slug'
    | 'phrase_accroche'
    | 'description'
    | 'composition'
    | 'prix_min'
    | 'prix_max'
    | 'caracteristiques'
    | 'informations'
    | 'options'
    | 'images'
    | 'en_stock'
    | 'mise_en_avant'
    | 'ordre'
    | 'published'
  > = lot as Pick<
    Tables<'lots_perennes'>,
    | 'id'
    | 'nom'
    | 'slug'
    | 'phrase_accroche'
    | 'description'
    | 'composition'
    | 'prix_min'
    | 'prix_max'
    | 'caracteristiques'
    | 'informations'
    | 'options'
    | 'images'
    | 'en_stock'
    | 'mise_en_avant'
    | 'ordre'
    | 'published'
  >

  const boundUpdate = updateLotPerenne.bind(null, typedLot.id)

  return (
    <>
      <div className="mb-6">
        <a
          href="/gestion/lots-perennes"
          className="text-xs font-inter text-gris-chaud hover:text-charbon transition-colors"
        >
          ← Lots du quotidien
        </a>
        <h1 className="font-playfair text-2xl font-bold text-charbon mt-2">
          Modifier — {typedLot.nom}
        </h1>
      </div>

      <div className="bg-white border border-beige-clair rounded-card p-6">
        <LotPereenneForm
          action={boundUpdate}
          lotId={typedLot.id}
          defaultValues={{
            nom: typedLot.nom,
            slug: typedLot.slug,
            phrase_accroche: typedLot.phrase_accroche,
            description: typedLot.description,
            composition: typedLot.composition,
            prix_min: typedLot.prix_min,
            prix_max: typedLot.prix_max,
            caracteristiques: typedLot.caracteristiques as Caracteristique[] | null,
            informations: typedLot.informations as string[] | null,
            options: typedLot.options as OptionProduit[] | null,
            en_stock: typedLot.en_stock,
            mise_en_avant: typedLot.mise_en_avant,
            ordre: typedLot.ordre,
            published: typedLot.published,
          }}
          submitLabel="Enregistrer les modifications"
        />
      </div>

      {/* Galerie d'images — rendue hors du form principal pour éviter les <form> imbriqués */}
      <div className="mt-6 bg-white border border-beige-clair rounded-card p-6">
        <ImageGallery
          lotId={typedLot.id}
          images={typedLot.images as ImageGalerie[] | null}
        />
      </div>
    </>
  )
}

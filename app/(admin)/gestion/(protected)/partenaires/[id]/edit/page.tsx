import { notFound } from 'next/navigation'
import { createAdminClient } from '@/lib/supabase/server'
import { PartenaireForm } from '../../_form'
import { updatePartenaire } from '../../actions'

type Props = { params: { id: string } }

export default async function EditPartenairePage({ params }: Props) {
  const supabase = createAdminClient()
  const { data } = await supabase
    .from('partenaires')
    .select('id, nom, description, lien, image, published')
    .eq('id', params.id)
    .is('deleted_at', null)
    .single()

  if (!data) notFound()

  const action = updatePartenaire.bind(null, data.id)

  return (
    <>
      <div className="mb-6">
        <h1 className="font-playfair text-2xl font-bold text-charbon">Modifier le partenaire</h1>
        <p className="font-inter text-sm text-gris-chaud mt-0.5">{data.nom}</p>
      </div>
      <PartenaireForm
        action={action}
        submitLabel="Enregistrer les modifications"
        defaultValues={{
          nom:         data.nom         ?? '',
          description: data.description ?? '',
          lien:        data.lien        ?? '',
          image:       data.image       ?? '',
          published:   data.published   ?? false,
        }}
      />
    </>
  )
}

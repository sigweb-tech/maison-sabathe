import { notFound } from 'next/navigation'
import { createAdminClient } from '@/lib/supabase/server'
import { FaqItemForm } from '../../_form'
import { updateFaqItem } from '../../actions'

export default async function EditFaqPage({ params }: { params: { id: string } }) {
  const supabase = createAdminClient()
  const { data } = await supabase
    .from('faq_items')
    .select('id, question, reponse, published')
    .eq('id', params.id)
    .is('deleted_at', null)
    .single()

  if (!data) notFound()

  const action = updateFaqItem.bind(null, data.id)

  return (
    <>
      <div className="mb-6">
        <a href="/gestion/faq" className="text-xs font-inter text-gris-chaud hover:text-charbon transition-colors">
          ← FAQ
        </a>
        <h1 className="font-playfair text-2xl font-bold text-charbon mt-2">Modifier la question</h1>
      </div>
      <div className="bg-white border border-beige-clair rounded-card p-6">
        <FaqItemForm
          action={action}
          submitLabel="Enregistrer les modifications"
          defaultValues={{ question: data.question, reponse: data.reponse, published: data.published }}
        />
      </div>
    </>
  )
}

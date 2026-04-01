import { createClient } from '@/lib/supabase/server'
import { CGVForm } from './_form'

async function getContenu() {
  const supabase = createClient()
  const { data } = await supabase
    .from('parametres')
    .select('valeur')
    .eq('cle', 'cgv')
    .single()
  return data?.valeur ?? ''
}

export default async function CGVAdminPage() {
  const contenu = await getContenu()

  return (
    <>
      <div className="mb-6">
        <h1 className="font-playfair text-2xl font-bold text-charbon">Conditions générales de vente</h1>
        <p className="font-inter text-sm text-gris-chaud mt-0.5">
          Contenu affiché sur la page <span className="font-medium">/conditions-generales-de-vente</span>.
        </p>
      </div>
      <CGVForm defaultValue={contenu} />
    </>
  )
}

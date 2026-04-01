import { createClient } from '@/lib/supabase/server'
import { PolitiqueConfidentialiteForm } from './_form'

async function getContenu() {
  const supabase = createClient()
  const { data } = await supabase
    .from('parametres')
    .select('valeur')
    .eq('cle', 'politique_confidentialite')
    .single()
  return data?.valeur ?? ''
}

export default async function PolitiqueConfidentialiteAdminPage() {
  const contenu = await getContenu()

  return (
    <>
      <div className="mb-6">
        <h1 className="font-playfair text-2xl font-bold text-charbon">Politique de confidentialité</h1>
        <p className="font-inter text-sm text-gris-chaud mt-0.5">
          Contenu affiché sur la page <span className="font-medium">/politique-de-confidentialite</span>.
        </p>
      </div>
      <PolitiqueConfidentialiteForm defaultValue={contenu} />
    </>
  )
}

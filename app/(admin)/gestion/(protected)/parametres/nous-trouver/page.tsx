import { createClient } from '@/lib/supabase/server'
import { NousTrouverForm } from './_form'

const KEYS = ['contact_adresse', 'contact_telephone', 'contact_email', 'contact_horaires'] as const

async function getContact() {
  const supabase = createClient()
  const { data } = await supabase
    .from('parametres')
    .select('cle, valeur')
    .in('cle', [...KEYS])
  return Object.fromEntries((data ?? []).map((p) => [p.cle, p.valeur])) as Record<
    (typeof KEYS)[number],
    string
  >
}

export default async function NousTrouverAdminPage() {
  const params = await getContact()

  return (
    <>
      <div className="mb-6">
        <h1 className="font-playfair text-2xl font-bold text-charbon">Nous trouver</h1>
        <p className="font-inter text-sm text-gris-chaud mt-0.5">
          Adresse, téléphone, email et horaires affichés dans le footer.
        </p>
      </div>
      <NousTrouverForm params={{
        contact_adresse:   params.contact_adresse   ?? '',
        contact_telephone: params.contact_telephone ?? '',
        contact_email:     params.contact_email     ?? '',
        contact_horaires:  params.contact_horaires  ?? '',
      }} />
    </>
  )
}

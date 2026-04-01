import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Mentions légales — Maison Sabathé',
  description: 'Mentions légales du site maisonsabathe.fr — Maison Sabathé, boucherie artisanale à Ségoufielle (32600).',
  robots: { index: false, follow: false },
}

async function getContenu() {
  const supabase = createClient()
  const { data } = await supabase
    .from('parametres')
    .select('valeur')
    .eq('cle', 'mentions_legales')
    .single()
  return data?.valeur ?? null
}

export default async function MentionsLegalesPage() {
  const contenu = await getContenu()

  return (
    <main className="bg-blanc-casse min-h-screen">
      <div className="page-container py-10 lg:py-14">
        <div className="max-w-3xl space-y-8">

          <h1 className="font-playfair text-h1 font-bold text-charbon">Mentions légales</h1>

          {contenu ? (
            <div
              className="rich-content font-inter text-gris-chaud leading-relaxed"
              dangerouslySetInnerHTML={{ __html: contenu }}
            />
          ) : (
            <div className="rounded-card border border-beige-clair bg-white p-6">
              <p className="font-inter text-sm text-gris-chaud">
                Le contenu de cette page n&apos;a pas encore été renseigné.
                Il peut être ajouté depuis l&apos;interface d&apos;administration.
              </p>
            </div>
          )}

        </div>
      </div>
    </main>
  )
}

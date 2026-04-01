import { createClient } from '@/lib/supabase/server'
import { HistoireForm } from './_form'

const KEYS = [
  'histoire_hero_image',
  'histoire_titre',
  'histoire_accroche',
  'histoire_texte',
  'histoire_image',
  'histoire_accroche_partenaires',
  'histoire_vignette_image',
  'histoire_vignette_titre',
  'histoire_vignette_accroche',
] as const

type HistoireKey = (typeof KEYS)[number]

export default async function ParametresHistoirePage() {
  const supabase = createClient()
  const { data } = await supabase
    .from('parametres')
    .select('cle, valeur')
    .in('cle', [...KEYS])

  const raw = Object.fromEntries((data ?? []).map((p) => [p.cle, p.valeur]))
  const params = Object.fromEntries(
    KEYS.map((k) => [k, raw[k] ?? ''])
  ) as Record<HistoireKey, string>

  return (
    <>
      <div className="mb-6">
        <a
          href="/gestion/parametres"
          className="text-xs font-inter text-gris-chaud hover:text-charbon transition-colors"
        >
          ← Paramètres
        </a>
        <h1 className="font-playfair text-2xl font-bold text-charbon mt-2">Notre histoire</h1>
        <p className="font-inter text-sm text-gris-chaud mt-0.5">
          Contenu affiché sur la page <span className="font-mono text-xs">/notre-histoire</span> et dans la section accueil.
        </p>
      </div>

      <div className="bg-white border border-beige-clair rounded-card p-6">
        <HistoireForm params={params} />
      </div>
    </>
  )
}

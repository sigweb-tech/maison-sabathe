import { LotSaisonForm } from '../_form'
import { createLotSaison } from '../actions'

export default function NouveauLotSaisonPage() {
  return (
    <>
      <div className="mb-6">
        <a
          href="/gestion/lots-saisons"
          className="text-xs font-inter text-gris-chaud hover:text-charbon transition-colors"
        >
          ← Lots de saison
        </a>
        <h1 className="font-playfair text-2xl font-bold text-charbon mt-2">
          Nouveau lot de saison
        </h1>
      </div>

      <div className="bg-white border border-beige-clair rounded-card p-6">
        <LotSaisonForm
          action={createLotSaison}
          submitLabel="Créer le lot"
        />
      </div>
    </>
  )
}

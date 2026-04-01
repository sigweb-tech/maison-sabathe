import { LotPereenneForm } from '../_form'
import { createLotPerenne } from '../actions'

export default function NouveauLotPerennePage() {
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
          Nouveau lot pérenne
        </h1>
      </div>

      <div className="bg-white border border-beige-clair rounded-card p-6">
        <LotPereenneForm
          action={createLotPerenne}
          submitLabel="Créer le lot"
        />
      </div>
    </>
  )
}

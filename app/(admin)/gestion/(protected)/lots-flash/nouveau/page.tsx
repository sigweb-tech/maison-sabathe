import { LotFlashForm } from '../_form'
import { createLotFlash } from '../actions'

export default function NouveauLotFlashPage() {
  return (
    <>
      <div className="mb-6">
        <a
          href="/gestion/lots-flash"
          className="text-xs font-inter text-gris-chaud hover:text-charbon transition-colors"
        >
          ← Lots flash
        </a>
        <h1 className="font-playfair text-2xl font-bold text-charbon mt-2">
          Nouveau lot flash
        </h1>
      </div>

      <div className="bg-white border border-beige-clair rounded-card p-6">
        <LotFlashForm
          action={createLotFlash}
          submitLabel="Créer le lot flash"
        />
      </div>
    </>
  )
}

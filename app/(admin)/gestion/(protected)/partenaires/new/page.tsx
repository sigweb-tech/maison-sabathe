import { PartenaireForm } from '../_form'
import { createPartenaire } from '../actions'

export default function NewPartenairePage() {
  return (
    <>
      <div className="mb-6">
        <h1 className="font-playfair text-2xl font-bold text-charbon">Nouveau partenaire</h1>
        <p className="font-inter text-sm text-gris-chaud mt-0.5">
          Ajoutez un éleveur, artisan ou producteur partenaire.
        </p>
      </div>
      <PartenaireForm action={createPartenaire} submitLabel="Créer le partenaire" />
    </>
  )
}

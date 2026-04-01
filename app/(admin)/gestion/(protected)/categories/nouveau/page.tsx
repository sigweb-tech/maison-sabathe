import { CategorieForm } from '../_form'
import { createCategorie } from '../actions'

export default function NouvelleCatégoriePage() {
  return (
    <>
      <div className="mb-6">
        <a
          href="/gestion/categories"
          className="text-xs font-inter text-gris-chaud hover:text-charbon transition-colors"
        >
          ← Catégories
        </a>
        <h1 className="font-playfair text-2xl font-bold text-charbon mt-2">
          Nouvelle catégorie
        </h1>
      </div>

      <div className="bg-white border border-beige-clair rounded-card p-6">
        <CategorieForm action={createCategorie} submitLabel="Créer la catégorie" />
      </div>
    </>
  )
}

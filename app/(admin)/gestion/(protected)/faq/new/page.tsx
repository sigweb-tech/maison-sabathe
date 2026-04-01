import { FaqItemForm } from '../_form'
import { createFaqItem } from '../actions'

export default function NouvelleFaqPage() {
  return (
    <>
      <div className="mb-6">
        <a href="/gestion/faq" className="text-xs font-inter text-gris-chaud hover:text-charbon transition-colors">
          ← FAQ
        </a>
        <h1 className="font-playfair text-2xl font-bold text-charbon mt-2">Nouvelle question</h1>
      </div>
      <div className="bg-white border border-beige-clair rounded-card p-6">
        <FaqItemForm action={createFaqItem} submitLabel="Créer la question" />
      </div>
    </>
  )
}

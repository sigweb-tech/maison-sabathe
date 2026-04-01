import Link from 'next/link'

const sections = [
  {
    label: 'Notre histoire',
    href: '/gestion/parametres/notre-histoire',
    description: 'Hero, image sticky, texte, vignette accueil',
    available: true,
  },
  {
    label: 'Nous trouver',
    href: '/gestion/parametres/nous-trouver',
    description: 'Adresse, téléphone, email, horaires (footer)',
    available: true,
  },
  {
    label: 'Mentions légales',
    href: '/gestion/parametres/mentions-legales',
    description: 'Contenu de la page /mentions-legales',
    available: true,
  },
  {
    label: 'Politique de confidentialité',
    href: '/gestion/parametres/politique-confidentialite',
    description: 'Contenu de la page /politique-de-confidentialite',
    available: true,
  },
  {
    label: 'CGV',
    href: '/gestion/parametres/cgv',
    description: 'Conditions générales de vente',
    available: true,
  },
]

export default function ParametresPage() {
  return (
    <>
      <div className="mb-6">
        <h1 className="font-playfair text-2xl font-bold text-charbon">Paramètres</h1>
        <p className="font-inter text-sm text-gris-chaud mt-0.5">
          Configuration des contenus vitrines du site.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {sections.map((item) =>
          item.available ? (
            <Link
              key={item.href}
              href={item.href}
              className="group bg-white border border-beige-clair rounded-card p-5 hover:border-beige-dore hover:shadow-sm transition-all"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-inter text-sm font-semibold text-charbon">{item.label}</p>
                  <p className="font-inter text-xs text-gris-chaud mt-0.5">{item.description}</p>
                </div>
                <span className="text-beige-dore font-inter text-xs shrink-0 mt-0.5 group-hover:translate-x-0.5 transition-transform">
                  →
                </span>
              </div>
            </Link>
          ) : (
            <div
              key={item.href}
              className="bg-white border border-beige-clair rounded-card p-5 opacity-50 cursor-not-allowed"
            >
              <p className="font-inter text-sm font-semibold text-charbon">{item.label}</p>
              <p className="font-inter text-xs text-gris-chaud mt-0.5">{item.description}</p>
              <p className="font-inter text-xs text-gris-chaud mt-3">À venir</p>
            </div>
          )
        )}
      </div>
    </>
  )
}

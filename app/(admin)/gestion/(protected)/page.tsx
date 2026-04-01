import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type Stat = { value: number | null; label: string }

type Section = {
  group: string
  items: {
    label: string
    href: string
    description: string
    stat?: Stat
    available: boolean
  }[]
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function GestionPage() {
  const supabase = createClient()
  const now = new Date().toISOString()

  // Toutes les requêtes de comptage en parallèle
  const [
    { count: nbCategories },
    { count: nbProduits },
    { count: nbLotsPerennes },
    { count: nbLotsSaisons },
    { count: nbLotsFlash },
    { count: nbCreneaux },
  ] = await Promise.all([
    supabase
      .from('categories')
      .select('*', { count: 'exact', head: true })
      .is('deleted_at', null),
    supabase
      .from('produits')
      .select('*', { count: 'exact', head: true })
      .is('deleted_at', null),
    supabase
      .from('lots_perennes')
      .select('*', { count: 'exact', head: true })
      .is('deleted_at', null),
    supabase
      .from('lots_saison')
      .select('*', { count: 'exact', head: true })
      .is('deleted_at', null),
    supabase
      .from('lots_flash')
      .select('*', { count: 'exact', head: true })
      .is('deleted_at', null),
    supabase
      .from('programmation')
      .select('*', { count: 'exact', head: true })
      .eq('published', true)
      .is('deleted_at', null)
      .gt('date_fin', now),
  ])

  function plural(n: number | null, singular: string, plural: string): string {
    if (n === null) return '—'
    return `${n} ${n <= 1 ? singular : plural}`
  }

  const sections: Section[] = [
    {
      group: 'Catalogue',
      items: [
        {
          label: 'Catégories',
          href: '/gestion/categories',
          description: 'Familles de produits',
          stat: { value: nbCategories, label: plural(nbCategories, 'catégorie', 'catégories') },
          available: true,
        },
        {
          label: 'Produits',
          href: '/gestion/produits',
          description: 'Fiches produits individuelles',
          stat: { value: nbProduits, label: plural(nbProduits, 'produit', 'produits') },
          available: true,
        },
      ],
    },
    {
      group: 'Lots & Offres',
      items: [
        {
          label: 'Lots du quotidien',
          href: '/gestion/lots-perennes',
          description: 'Offres fixes toute l\'année',
          stat: { value: nbLotsPerennes, label: plural(nbLotsPerennes, 'lot', 'lots') },
          available: true,
        },
        {
          label: 'Lots de saison',
          href: '/gestion/lots-saisons',
          description: 'Offres liées aux saisons',
          stat: { value: nbLotsSaisons, label: plural(nbLotsSaisons, 'lot', 'lots') },
          available: true,
        },
        {
          label: 'Lots flash',
          href: '/gestion/lots-flash',
          description: 'Bibliothèque de lots éphémères',
          stat: { value: nbLotsFlash, label: plural(nbLotsFlash, 'lot', 'lots') },
          available: true,
        },
      ],
    },
    {
      group: 'Diffusion',
      items: [
        {
          label: 'Programmation',
          href: '/gestion/programmation',
          description: 'Planifier la diffusion des contenus',
          stat: {
            value: nbCreneaux,
            label:
              nbCreneaux === null
                ? '—'
                : nbCreneaux === 0
                  ? 'Aucun créneau actif'
                  : plural(nbCreneaux, 'créneau actif', 'créneaux actifs'),
          },
          available: true,
        },
      ],
    },
    {
      group: 'Communication',
      items: [
        {
          label: 'Commandes',
          href: '/gestion/commandes',
          description: 'Suivi des commandes',
          available: false,
        },
        {
          label: 'Messages',
          href: '/gestion/messages',
          description: 'Formulaire de contact',
          available: false,
        },
      ],
    },
    {
      group: 'Site vitrine',
      items: [
        {
          label: 'Partenaires',
          href: '/gestion/partenaires',
          description: 'Éleveurs, artisans et producteurs',
          available: true,
        },
        {
          label: 'FAQ',
          href: '/gestion/faq',
          description: 'Questions fréquentes',
          available: true,
        },
        {
          label: 'Paramètres',
          href: '/gestion/parametres',
          description: 'Contenus vitrines du site',
          available: true,
        },
      ],
    },
  ]

  return (
    <>
      {/* En-tête */}
      <div className="mb-10">
        <h1 className="font-playfair text-3xl font-bold text-charbon">
          Tableau de bord
        </h1>
        <p className="font-inter text-sm text-gris-chaud mt-1">
          Back-office Maison Sabathé
        </p>
      </div>

      {/* Sections */}
      <div className="space-y-10">
        {sections.map((section) => (
          <div key={section.group}>
            <h2 className="font-inter text-xs font-semibold text-gris-chaud uppercase tracking-widest mb-3">
              {section.group}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {section.items.map((item) =>
                item.available ? (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group bg-white border border-beige-clair rounded-card p-5 hover:border-beige-dore hover:shadow-sm transition-all"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-inter text-sm font-semibold text-charbon group-hover:text-charbon">
                          {item.label}
                        </p>
                        <p className="font-inter text-xs text-gris-chaud mt-0.5 truncate">
                          {item.description}
                        </p>
                      </div>
                      <span className="text-beige-dore font-inter text-xs shrink-0 mt-0.5 group-hover:translate-x-0.5 transition-transform">
                        →
                      </span>
                    </div>
                    {item.stat && (
                      <p className="font-inter text-xs font-medium text-beige-dore mt-3">
                        {item.stat.label}
                      </p>
                    )}
                  </Link>
                ) : (
                  <div
                    key={item.href}
                    className="bg-white border border-beige-clair rounded-card p-5 opacity-50 cursor-not-allowed"
                  >
                    <p className="font-inter text-sm font-semibold text-charbon">
                      {item.label}
                    </p>
                    <p className="font-inter text-xs text-gris-chaud mt-0.5 truncate">
                      {item.description}
                    </p>
                    <p className="font-inter text-xs text-gris-chaud mt-3">
                      À venir
                    </p>
                  </div>
                )
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

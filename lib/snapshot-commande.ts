/**
 * lib/snapshot-commande.ts — Maison Sabathé
 *
 * Type et helper pour construire le snapshot d'une commande.
 *
 * Un snapshot est un enregistrement autonome des lignes commandées au moment T.
 * Il reste lisible même si le produit change de nom, de prix, est dépublié ou supprimé.
 * Stocké dans commandes.produits (JSONB).
 */

export interface LigneCommandeSnapshot {
  /** ID origine dans le catalogue (utile pour l'admin et les stats) */
  id: string
  type: 'produit' | 'lot-perenne' | 'lot-saison' | 'lot-flash'
  /** Nom au moment de la commande */
  nom: string
  slug: string
  image: string | null
  /** Options choisies — ex: { "Cuisson": "Rosé" } */
  options: Record<string, string>
  quantite: number
  /** Prix frais depuis la BDD au moment de la commande */
  prixMin: number | null
  prixMax: number | null
  /** Prix unitaire retenu pour le calcul du total */
  prixUnitaire: number | null
  /** Libellé affiché — ex: "12,50 €" ou "De 10,00 € à 15,00 €" */
  libelléPrix: string
  /** Sous-total de ligne : prixUnitaire × quantite (null si prix indéterminé) */
  sousTotal: number | null
}

function fmt(v: number): string {
  return (
    v.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) +
    '\u00a0€'
  )
}

export function buildLigneSnapshot(params: {
  id: string
  type: LigneCommandeSnapshot['type']
  nom: string
  slug: string
  image: string | null
  prixMin: number | null
  prixMax: number | null
  options: Record<string, string>
  quantite: number
}): LigneCommandeSnapshot {
  const { id, type, nom, slug, image, prixMin, prixMax, options, quantite } = params

  const isFixe = prixMax == null || prixMax === prixMin
  const prixUnitaire = prixMin

  let libelléPrix: string
  if (isFixe && prixMin != null) {
    libelléPrix = fmt(prixMin)
  } else if (prixMin != null && prixMax != null) {
    libelléPrix = `De ${fmt(prixMin)} à ${fmt(prixMax)}`
  } else {
    libelléPrix = 'Prix en boutique'
  }

  const sousTotal = prixUnitaire != null ? prixUnitaire * quantite : null

  return {
    id,
    type,
    nom,
    slug,
    image,
    options,
    quantite,
    prixMin,
    prixMax,
    prixUnitaire,
    libelléPrix,
    sousTotal,
  }
}

export function calculerTotaux(lignes: LigneCommandeSnapshot[]): {
  sousTotal: number
  total: number
} {
  const sousTotal = lignes.reduce((sum, l) => sum + (l.sousTotal ?? 0), 0)
  return { sousTotal, total: sousTotal }
}

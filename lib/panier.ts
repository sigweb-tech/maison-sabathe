/**
 * lib/panier.ts — Maison Sabathé
 *
 * Gestion du panier client, stocké en cookie navigateur.
 *
 * Fonctions côté client (browser) :
 *   getPanier, savePanier, addToPanier, removeFromPanier, updateQuantite, clearPanier
 *
 * Fonction côté serveur (next/headers) :
 *   parsePanierCookie
 */

const COOKIE_NAME = 'sabathe_panier'
const DUREE_DEFAUT_JOURS = 7

export interface ItemPanier {
  id: string
  type: 'produit' | 'lot-perenne' | 'lot-saison' | 'lot-flash'
  nom: string
  slug: string
  image: string | null
  prixMin: number | null
  prixMax: number | null
  quantite: number
  options: Record<string, string>
}

/**
 * Clé unique pour un item dans le panier.
 * Même produit + mêmes options = même ligne, quantité incrémentée.
 */
export function cléItem(item: Pick<ItemPanier, 'id' | 'options'>): string {
  const opts = Object.entries(item.options)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}:${v}`)
    .join('|')
  return opts ? `${item.id}__${opts}` : item.id
}

// ---------------------------------------------------------------------------
// Lecture / écriture cookie — côté client uniquement
// ---------------------------------------------------------------------------

function lireCookieClient(): ItemPanier[] {
  if (typeof document === 'undefined') return []
  try {
    const match = document.cookie
      .split('; ')
      .find((row) => row.startsWith(`${COOKIE_NAME}=`))
    if (!match) return []
    const valeur = decodeURIComponent(match.split('=').slice(1).join('='))
    const parsed = JSON.parse(valeur)
    if (!Array.isArray(parsed)) return []
    return parsed as ItemPanier[]
  } catch {
    return []
  }
}

function écrireCookieClient(items: ItemPanier[], dureejours = DUREE_DEFAUT_JOURS): void {
  if (typeof document === 'undefined') return
  const expires = new Date()
  expires.setDate(expires.getDate() + dureejours)
  const valeur = encodeURIComponent(JSON.stringify(items))
  document.cookie = `${COOKIE_NAME}=${valeur}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`
}

// ---------------------------------------------------------------------------
// API publique — côté client
// ---------------------------------------------------------------------------

export function getPanier(): ItemPanier[] {
  return lireCookieClient()
}

export function savePanier(items: ItemPanier[], dureejours?: number): void {
  écrireCookieClient(items, dureejours)
}

/**
 * Ajoute un article au panier.
 * Si le même article (même id + mêmes options) existe déjà, la quantité est incrémentée.
 */
export function addToPanier(
  item: Omit<ItemPanier, 'quantite'>,
  quantite = 1,
  dureejours?: number
): void {
  const panier = lireCookieClient()
  const cle = cléItem(item)
  const existant = panier.find((i) => cléItem(i) === cle)
  if (existant) {
    existant.quantite = Math.max(1, existant.quantite + quantite)
  } else {
    panier.push({ ...item, quantite })
  }
  écrireCookieClient(panier, dureejours)
}

export function removeFromPanier(itemId: string, options: Record<string, string>): void {
  const panier = lireCookieClient()
  const cle = cléItem({ id: itemId, options })
  écrireCookieClient(panier.filter((i) => cléItem(i) !== cle))
}

export function updateQuantite(
  itemId: string,
  options: Record<string, string>,
  quantite: number
): void {
  if (quantite < 1) {
    removeFromPanier(itemId, options)
    return
  }
  const panier = lireCookieClient()
  const cle = cléItem({ id: itemId, options })
  const item = panier.find((i) => cléItem(i) === cle)
  if (item) {
    item.quantite = quantite
    écrireCookieClient(panier)
  }
}

export function clearPanier(): void {
  if (typeof document === 'undefined') return
  document.cookie = `${COOKIE_NAME}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Lax`
}

// ---------------------------------------------------------------------------
// Parsing côté serveur — à utiliser avec cookies() de next/headers
// ---------------------------------------------------------------------------

export function parsePanierCookie(valeur: string | undefined): ItemPanier[] {
  if (!valeur) return []
  try {
    const parsed = JSON.parse(decodeURIComponent(valeur))
    if (!Array.isArray(parsed)) return []
    return parsed as ItemPanier[]
  } catch {
    return []
  }
}

import type { Metadata } from 'next'
import Link from 'next/link'
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { parsePanierCookie } from '@/lib/panier'
import { getCreneauxDisponibles } from '@/lib/creneaux-retrait'
import { CommanderClient } from './_commander-client'

export const metadata: Metadata = {
  title: 'Commander — Maison Sabathé',
  robots: { index: false, follow: false },
}

// ---------------------------------------------------------------------------
// Validation stock — réutilise la même logique que /panier
// ---------------------------------------------------------------------------

async function validerPanier(
  items: ReturnType<typeof parsePanierCookie>,
  supabase: ReturnType<typeof createClient>
) {
  if (items.length === 0) return { itemsValides: [], nomsSupprimes: [] }

  const now = new Date().toISOString()
  const itemsValides: typeof items = []
  const nomsSupprimes: string[] = []

  const groupeProduits = items.filter((i) => i.type === 'produit')
  const groupePerennes = items.filter((i) => i.type === 'lot-perenne')
  const groupeSaison = items.filter((i) => i.type === 'lot-saison')
  const groupeFlash = items.filter((i) => i.type === 'lot-flash')

  if (groupeProduits.length > 0) {
    const { data } = await supabase
      .from('produits')
      .select('id')
      .in('id', groupeProduits.map((i) => i.id))
      .eq('published', true)
      .is('deleted_at', null)
      .eq('en_stock', true)
    const validIds = new Set((data ?? []).map((r: { id: string }) => r.id))
    for (const item of groupeProduits) {
      if (validIds.has(item.id)) itemsValides.push(item)
      else nomsSupprimes.push(item.nom)
    }
  }

  if (groupePerennes.length > 0) {
    const { data } = await supabase
      .from('lots_perennes')
      .select('id')
      .in('id', groupePerennes.map((i) => i.id))
      .eq('published', true)
      .is('deleted_at', null)
      .eq('en_stock', true)
    const validIds = new Set((data ?? []).map((r: { id: string }) => r.id))
    for (const item of groupePerennes) {
      if (validIds.has(item.id)) itemsValides.push(item)
      else nomsSupprimes.push(item.nom)
    }
  }

  if (groupeSaison.length > 0) {
    const { data } = await supabase
      .from('lots_saison')
      .select('id')
      .in('id', groupeSaison.map((i) => i.id))
      .eq('published', true)
      .is('deleted_at', null)
      .eq('en_stock', true)
    const validIds = new Set((data ?? []).map((r: { id: string }) => r.id))
    for (const item of groupeSaison) {
      if (validIds.has(item.id)) itemsValides.push(item)
      else nomsSupprimes.push(item.nom)
    }
  }

  if (groupeFlash.length > 0) {
    const { data } = await supabase
      .from('lots_flash')
      .select('id')
      .in('id', groupeFlash.map((i) => i.id))
      .eq('published', true)
      .is('deleted_at', null)
      .eq('en_stock', true)
      .lte('date_publication', now)
      .gt('date_expiration', now)
    const validIds = new Set((data ?? []).map((r: { id: string }) => r.id))
    for (const item of groupeFlash) {
      if (validIds.has(item.id)) itemsValides.push(item)
      else nomsSupprimes.push(item.nom)
    }
  }

  return { itemsValides, nomsSupprimes }
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function CommanderPage() {
  const cookieStore = cookies()
  const rawCookie = cookieStore.get('sabathe_panier')?.value
  const itemsBruts = parsePanierCookie(rawCookie)

  // Panier vide — on affiche un message avant de tout charger
  if (itemsBruts.length === 0) {
    return (
      <main className="bg-blanc-casse min-h-screen">
        <div className="container py-8 lg:py-12 max-w-2xl mx-auto text-center space-y-5">
          <p className="font-playfair text-xl text-gris-chaud">Votre panier est vide</p>
          <p className="font-inter text-sm text-gris-chaud">
            Ajoutez des articles à votre panier avant de commander.
          </p>
          <Link
            href="/nos-produits"
            className="inline-flex items-center px-6 py-3 rounded-btn bg-beige-dore hover:bg-beige-dore-hover text-charbon font-inter text-sm font-medium transition-colors"
          >
            Découvrir nos produits
          </Link>
        </div>
      </main>
    )
  }

  const supabase = createClient()

  const [{ itemsValides, nomsSupprimes }, creneaux, rgpdResult] = await Promise.all([
    validerPanier(itemsBruts, supabase),
    getCreneauxDisponibles(),
    supabase
      .from('parametres')
      .select('valeur')
      .eq('cle', 'rgpd_texte_formulaire')
      .maybeSingle(),
  ])

  // Articles retirés lors de la validation → redirige vers le panier avec les items valides
  // (le cookie sera mis à jour côté client via PanierClient)
  // Ici on passe simplement les items valides à CommanderClient qui affichera un avertissement
  // si des articles ont été supprimés.

  const rgpdTexte = rgpdResult.data?.valeur ?? null

  // Si plus aucun article valide après validation
  if (itemsValides.length === 0) {
    return (
      <main className="bg-blanc-casse min-h-screen">
        <div className="container py-8 lg:py-12 max-w-2xl mx-auto text-center space-y-5">
          <p className="font-playfair text-xl text-gris-chaud">
            Votre panier ne contient plus d&apos;articles disponibles
          </p>
          <p className="font-inter text-sm text-gris-chaud">
            {nomsSupprimes.length > 0 &&
              `Les articles suivants ne sont plus disponibles\u00a0: ${nomsSupprimes.join(', ')}.`}
          </p>
          <Link
            href="/panier"
            className="inline-flex items-center px-6 py-3 rounded-btn bg-beige-dore hover:bg-beige-dore-hover text-charbon font-inter text-sm font-medium transition-colors"
          >
            Retour au panier
          </Link>
        </div>
      </main>
    )
  }

  return (
    <CommanderClient
      items={itemsValides}
      creneaux={creneaux}
      rgpdTexte={rgpdTexte}
    />
  )
}

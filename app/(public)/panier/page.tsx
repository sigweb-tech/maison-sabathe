import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { parsePanierCookie } from '@/lib/panier'
import type { ItemPanier } from '@/lib/panier'
import { PanierClient } from './_panier-client'

export const metadata: Metadata = {
  title: 'Mon panier — Maison Sabathé',
  robots: { index: false, follow: false },
}

// ---------------------------------------------------------------------------
// Validation stock côté serveur
// ---------------------------------------------------------------------------

async function validatePanier(items: ItemPanier[]): Promise<{
  itemsValides: ItemPanier[]
  nomsSupprimes: string[]
}> {
  if (items.length === 0) return { itemsValides: [], nomsSupprimes: [] }

  const supabase = createClient()
  const now = new Date().toISOString()

  const itemsValides: ItemPanier[] = []
  const nomsSupprimes: string[] = []

  // Grouper par type pour minimiser les requêtes
  const groupeProduits = items.filter((i) => i.type === 'produit')
  const groupePerennes = items.filter((i) => i.type === 'lot-perenne')
  const groupeSaison = items.filter((i) => i.type === 'lot-saison')
  const groupeFlash = items.filter((i) => i.type === 'lot-flash')

  // Valider produits
  if (groupeProduits.length > 0) {
    try {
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
    } catch {
      groupeProduits.forEach((i) => nomsSupprimes.push(i.nom))
    }
  }

  // Valider lots pérennes
  if (groupePerennes.length > 0) {
    try {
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
    } catch {
      groupePerennes.forEach((i) => nomsSupprimes.push(i.nom))
    }
  }

  // Valider lots de saison
  if (groupeSaison.length > 0) {
    try {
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
    } catch {
      groupeSaison.forEach((i) => nomsSupprimes.push(i.nom))
    }
  }

  // Valider lots flash — vérifier aussi les dates
  if (groupeFlash.length > 0) {
    try {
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
    } catch {
      groupeFlash.forEach((i) => nomsSupprimes.push(i.nom))
    }
  }

  // Conserver l'ordre original du panier
  const ordreOriginal = items.map((i) => i.id)
  itemsValides.sort(
    (a, b) => ordreOriginal.indexOf(a.id) - ordreOriginal.indexOf(b.id)
  )

  return { itemsValides, nomsSupprimes }
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function PanierPage() {
  const cookieStore = cookies()
  const rawCookie = cookieStore.get('sabathe_panier')?.value
  const itemsBruts = parsePanierCookie(rawCookie)

  const { itemsValides, nomsSupprimes } = await validatePanier(itemsBruts)

  const { data: paramData } = await createClient()
    .from('parametres')
    .select('valeur')
    .eq('cle', 'panier_texte_important')
    .maybeSingle()

  const texteImportant = paramData?.valeur ?? null

  return (
    <PanierClient
      itemsInitiaux={itemsValides}
      nomsSupprimes={nomsSupprimes}
      texteImportant={texteImportant}
    />
  )
}

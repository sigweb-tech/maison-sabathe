'use client'

import { useEffect } from 'react'
import { clearPanier } from '@/lib/panier'

/**
 * Vide le cookie panier une fois la commande confirmée.
 * Rendu invisible — aucun impact visuel.
 * Idempotent : si le panier est déjà vide, clearPanier() est sans effet.
 */
export function ViderPanier() {
  useEffect(() => {
    clearPanier()
  }, [])

  return null
}

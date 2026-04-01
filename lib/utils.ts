import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Génère un slug URL-safe depuis une chaîne (sans accents, minuscules, tirets)
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // supprime les accents
    .replace(/[^a-z0-9\s-]/g, '')   // garde lettres, chiffres, espaces, tirets
    .replace(/\s+/g, '-')            // espaces → tirets
    .replace(/-+/g, '-')             // multiple tirets → un seul
    .trim()
    .replace(/^-|-$/g, '')           // retire tirets en début/fin
}

/**
 * Génère un numéro de commande au format SAB-YYYY-XXXX
 */
export function generateOrderNumber(year: number, counter: number): string {
  const paddedCounter = counter.toString().padStart(4, '0')
  return `SAB-${year}-${paddedCounter}`
}

/**
 * Calcule le créneau de retrait selon l'heure de commande
 * Avant 12h → retrait dès 15h le jour même
 * Après 12h → retrait dès 8h30 le lendemain
 */
export function calculatePickupSlot(
  orderDate: Date,
  cutoffHour = 12,
  sameDayHour = 15,
  nextDayHour = 8,
  nextDayMinute = 30,
): { date: Date; heureMin: string } {
  const hours = orderDate.getHours()
  const isBeforeCutoff = hours < cutoffHour

  if (isBeforeCutoff) {
    const pickupDate = new Date(orderDate)
    pickupDate.setHours(sameDayHour, 0, 0, 0)
    return { date: pickupDate, heureMin: `${sameDayHour}h00` }
  } else {
    const pickupDate = new Date(orderDate)
    pickupDate.setDate(pickupDate.getDate() + 1)
    pickupDate.setHours(nextDayHour, nextDayMinute, 0, 0)
    return {
      date: pickupDate,
      heureMin: `${nextDayHour}h${nextDayMinute.toString().padStart(2, '0')}`,
    }
  }
}

/**
 * Formate une date en français
 */
export function formatDateFr(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

/**
 * Formate un prix (ex: 12.5 → "12,50 €")
 */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(price)
}

/**
 * Formate une fourchette de prix (prixMin - prixMax)
 */
export function formatPriceRange(prixMin?: number | null, prixMax?: number | null): string {
  if (!prixMin && !prixMax) return ''
  if (prixMin && prixMax && prixMin !== prixMax) {
    return `${formatPrice(prixMin)} – ${formatPrice(prixMax)}`
  }
  return formatPrice(prixMin ?? prixMax ?? 0)
}

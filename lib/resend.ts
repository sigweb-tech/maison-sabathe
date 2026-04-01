import { Resend } from 'resend'

/**
 * Retourne une instance Resend uniquement si RESEND_API_KEY est définie.
 * Jamais instancié au chargement du module — toujours appelé au moment de l'envoi.
 */
export function getResend(): Resend | null {
  const key = process.env.RESEND_API_KEY
  if (!key) return null
  return new Resend(key)
}

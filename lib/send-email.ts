/**
 * lib/send-email.ts — Maison Sabathé
 *
 * Fonction d'envoi d'email générique via Resend.
 * Ne lève JAMAIS d'exception — les erreurs sont loggées côté serveur uniquement.
 * L'expéditeur est lu depuis les paramètres Supabase (jamais hardcodé).
 */

import type { ReactElement } from 'react'
import { getResend } from '@/lib/resend'
import { createClient } from '@/lib/supabase/server'

interface SendEmailOptions {
  to: string | string[]
  subject: string
  template: ReactElement
}

export async function sendEmail({ to, subject, template }: SendEmailOptions): Promise<void> {
  try {
    const resend = getResend()
    if (!resend) {
      console.warn('[sendEmail] RESEND_API_KEY absente — email ignoré:', subject)
      return
    }

    const supabase = createClient()
    const { data } = await supabase
      .from('parametres')
      .select('valeur')
      .eq('cle', 'email_expediteur')
      .maybeSingle()

    const from = data?.valeur ?? 'Maison Sabathé <noreply@maisonsabathe.fr>'

    await resend.emails.send({
      from,
      to: Array.isArray(to) ? to : [to],
      subject,
      react: template,
    })
  } catch (error) {
    // Ne jamais laisser remonter l'erreur — la commande est déjà créée
    console.error('[sendEmail] Erreur Resend:', { to, subject, error })
  }
}

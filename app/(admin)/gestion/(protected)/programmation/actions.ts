'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

export type ActionState = { errors?: Partial<Record<string, string[]>>; success?: boolean }

// ---------------------------------------------------------------------------
// Schéma — création d'un créneau lot flash
// ---------------------------------------------------------------------------

const ProgrammationLotFlashSchema = z
  .object({
    lot_flash_id: z.string().uuid('Sélectionnez un lot flash valide'),
    date_debut:   z.string().min(1, 'La date de début est requise'),
    date_fin:     z.string().min(1, 'La date de fin est requise'),
    published:    z
      .preprocess((v) => v === 'true' || v === 'on' || v === true, z.boolean())
      .default(true),
  })
  .refine(
    (d) => new Date(d.date_fin) > new Date(d.date_debut),
    { message: 'La date de fin doit être postérieure à la date de début', path: ['date_fin'] }
  )

// ---------------------------------------------------------------------------
// programmerLotFlash — crée un créneau de diffusion
// ---------------------------------------------------------------------------

export async function programmerLotFlash(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = ProgrammationLotFlashSchema.safeParse({
    lot_flash_id: formData.get('lot_flash_id'),
    date_debut:   formData.get('date_debut'),
    date_fin:     formData.get('date_fin'),
    published:    formData.get('published'),
  })

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors }
  }

  const { lot_flash_id, date_debut, date_fin, published } = parsed.data
  const supabase = createClient()

  // Garde-fou : vérifier qu'aucun créneau publié ne chevauche la période demandée
  const { data: overlap } = await supabase
    .from('programmation')
    .select('id')
    .eq('type', 'lot-flash')
    .eq('published', true)
    .is('deleted_at', null)
    .lt('date_debut', date_fin)
    .gt('date_fin', date_debut)
    .limit(1)

  if (overlap && overlap.length > 0) {
    return {
      errors: {
        date_debut: [
          'Cette période chevauche une programmation existante. ' +
          'Supprimez ou ajustez le créneau en conflit avant de continuer.',
        ],
      },
    }
  }

  // Insertion du créneau
  const { error } = await supabase
    .from('programmation')
    .insert({
      type: 'lot-flash',
      lot_flash_id,
      date_debut,
      date_fin,
      published,
    })

  if (error) {
    console.error('[programmerLotFlash] insert error', error)
    return { errors: { general: ['Erreur lors de la programmation. Veuillez réessayer.'] } }
  }

  // Bridge FO — synchroniser les dates sur la fiche lot flash
  // (la fiche sera visible sur le FO dès que date_publication <= now <= date_expiration)
  // À terme : le FO interrogera directement la table programmation.
  if (published) {
    await supabase
      .from('lots_flash')
      .update({ date_publication: date_debut, date_expiration: date_fin })
      .eq('id', lot_flash_id)
      .is('deleted_at', null)
  }

  revalidateAll()
  return { success: true }
}

// ---------------------------------------------------------------------------
// activerCreneau — publie un créneau brouillon
// ---------------------------------------------------------------------------

export async function activerCreneau(
  id: string,
  lotFlashId: string
): Promise<{ error?: string }> {
  const supabase = createClient()

  const { data: creneau } = await supabase
    .from('programmation')
    .select('date_debut, date_fin')
    .eq('id', id)
    .is('deleted_at', null)
    .single()

  if (!creneau) return { error: 'Créneau introuvable' }

  // Vérifier chevauchement avec les créneaux déjà publiés
  const { data: overlap } = await supabase
    .from('programmation')
    .select('id')
    .eq('type', 'lot-flash')
    .eq('published', true)
    .is('deleted_at', null)
    .neq('id', id)
    .lt('date_debut', creneau.date_fin)
    .gt('date_fin', creneau.date_debut)
    .limit(1)

  if (overlap && overlap.length > 0) {
    return {
      error:
        'Cette période chevauche un créneau actif. Supprimez-le d\'abord.',
    }
  }

  await supabase
    .from('programmation')
    .update({ published: true })
    .eq('id', id)

  // Bridge FO
  await supabase
    .from('lots_flash')
    .update({ date_publication: creneau.date_debut, date_expiration: creneau.date_fin })
    .eq('id', lotFlashId)
    .is('deleted_at', null)

  revalidateAll()
  return {}
}

// ---------------------------------------------------------------------------
// supprimerProgrammation — soft delete + nettoyage bridge FO
// ---------------------------------------------------------------------------

export async function supprimerProgrammation(
  id: string,
  lotFlashId: string | null
): Promise<void> {
  const supabase = createClient()

  // Soft delete du créneau
  await supabase
    .from('programmation')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id)

  // Bridge FO — effacer les dates sur la fiche si plus aucun créneau actif/futur
  if (lotFlashId) {
    const now = new Date().toISOString()
    const { data: remaining } = await supabase
      .from('programmation')
      .select('id')
      .eq('type', 'lot-flash')
      .eq('lot_flash_id', lotFlashId)
      .eq('published', true)
      .is('deleted_at', null)
      .gt('date_fin', now)
      .limit(1)

    if (!remaining || remaining.length === 0) {
      await supabase
        .from('lots_flash')
        .update({ date_publication: null, date_expiration: null })
        .eq('id', lotFlashId)
        .is('deleted_at', null)
    }
  }

  revalidateAll()
}

// ---------------------------------------------------------------------------
// Revalidation
// ---------------------------------------------------------------------------

function revalidateAll() {
  revalidatePath('/gestion/programmation')
  revalidatePath('/lot-flash/[slug]', 'page')
  revalidatePath('/')
  revalidatePath('/nos-produits')
  revalidatePath('/lots-perennes')
  revalidatePath('/lots-saisons')
}

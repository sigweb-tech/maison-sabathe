'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export type ActionState = { error?: string; success?: boolean }

export async function updateNousTrouver(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const fields: Record<string, string> = {
      contact_adresse:   (formData.get('contact_adresse')   as string)?.trim() ?? '',
      contact_telephone: (formData.get('contact_telephone') as string)?.trim() ?? '',
      contact_email:     (formData.get('contact_email')     as string)?.trim() ?? '',
      contact_horaires:  (formData.get('contact_horaires')  as string) ?? '',
    }

    const supabase = createClient()
    for (const [cle, valeur] of Object.entries(fields)) {
      const { error } = await supabase
        .from('parametres')
        .upsert({ cle, valeur }, { onConflict: 'cle' })
      if (error) throw new Error("Erreur lors de l'enregistrement")
    }

    revalidatePath('/', 'layout')
    return { success: true }
  } catch (err) {
    return { error: (err as Error).message }
  }
}

'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export type ActionState = { error?: string; success?: boolean }

export async function updateMentionsLegales(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const valeur = (formData.get('mentions_legales') as string) ?? ''
    const supabase = createClient()
    const { error } = await supabase
      .from('parametres')
      .upsert({ cle: 'mentions_legales', valeur }, { onConflict: 'cle' })
    if (error) throw new Error("Erreur lors de l'enregistrement")
    revalidatePath('/mentions-legales')
    return { success: true }
  } catch (err) {
    return { error: (err as Error).message }
  }
}

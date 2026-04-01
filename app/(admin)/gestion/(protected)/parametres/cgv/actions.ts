'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export type ActionState = { error?: string; success?: boolean }

export async function updateCGV(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const valeur = (formData.get('cgv') as string) ?? ''
    const supabase = createClient()
    const { error } = await supabase
      .from('parametres')
      .upsert({ cle: 'cgv', valeur }, { onConflict: 'cle' })
    if (error) throw new Error("Erreur lors de l'enregistrement")
    revalidatePath('/conditions-generales-de-vente')
    return { success: true }
  } catch (err) {
    return { error: (err as Error).message }
  }
}

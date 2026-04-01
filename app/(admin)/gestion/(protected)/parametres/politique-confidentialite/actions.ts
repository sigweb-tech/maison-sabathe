'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export type ActionState = { error?: string; success?: boolean }

export async function updatePolitiqueConfidentialite(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const valeur = (formData.get('politique_confidentialite') as string) ?? ''
    const supabase = createClient()
    const { error } = await supabase
      .from('parametres')
      .upsert({ cle: 'politique_confidentialite', valeur }, { onConflict: 'cle' })
    if (error) throw new Error("Erreur lors de l'enregistrement")
    revalidatePath('/politique-de-confidentialite')
    return { success: true }
  } catch (err) {
    return { error: (err as Error).message }
  }
}

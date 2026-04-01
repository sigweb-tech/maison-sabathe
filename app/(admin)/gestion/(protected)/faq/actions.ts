'use server'

import { revalidateTag } from 'next/cache'
import { createClient, createAdminClient } from '@/lib/supabase/server'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ActionState = { error?: string; success?: boolean }

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function revalidate() {
  revalidateTag('admin-faq')
  revalidateTag('public-faq')
}

// ---------------------------------------------------------------------------
// Créer
// ---------------------------------------------------------------------------

export async function createFaqItem(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const question  = (formData.get('question') as string)?.trim()
    const reponse   = (formData.get('reponse')  as string) ?? ''
    const published = formData.get('published') === '1'

    if (!question) return { error: 'La question est obligatoire.' }

    const supabase = createAdminClient()

    // Récupère le max ordre actuel
    const { data: last } = await supabase
      .from('faq_items')
      .select('ordre')
      .is('deleted_at', null)
      .order('ordre', { ascending: false })
      .limit(1)
      .single()

    const ordre = (last?.ordre ?? 0) + 1

    const { error } = await supabase
      .from('faq_items')
      .insert({ question, reponse, ordre, published })

    if (error) throw new Error("Erreur lors de la création")
    revalidate()
    return { success: true }
  } catch (err) {
    return { error: (err as Error).message }
  }
}

// ---------------------------------------------------------------------------
// Modifier
// ---------------------------------------------------------------------------

export async function updateFaqItem(
  id: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const question  = (formData.get('question') as string)?.trim()
    const reponse   = (formData.get('reponse')  as string) ?? ''
    const published = formData.get('published') === '1'

    if (!question) return { error: 'La question est obligatoire.' }

    const supabase = createAdminClient()
    const { error } = await supabase
      .from('faq_items')
      .update({ question, reponse, published })
      .eq('id', id)

    if (error) throw new Error("Erreur lors de la mise à jour")
    revalidate()
    return { success: true }
  } catch (err) {
    return { error: (err as Error).message }
  }
}

// ---------------------------------------------------------------------------
// Publier / dépublier
// ---------------------------------------------------------------------------

export async function togglePublishFaqItem(id: string, published: boolean): Promise<void> {
  const supabase = createAdminClient()
  await supabase.from('faq_items').update({ published: !published }).eq('id', id)
  revalidate()
}

// ---------------------------------------------------------------------------
// Supprimer (soft delete)
// ---------------------------------------------------------------------------

export async function deleteFaqItem(id: string): Promise<void> {
  const supabase = createAdminClient()
  await supabase.from('faq_items').update({ deleted_at: new Date().toISOString() }).eq('id', id)
  revalidate()
}

// ---------------------------------------------------------------------------
// Réordonner (haut / bas)
// ---------------------------------------------------------------------------

export async function deplacerFaqItem(id: string, direction: 'haut' | 'bas'): Promise<void> {
  const supabase = createAdminClient()

  const { data: items } = await supabase
    .from('faq_items')
    .select('id, ordre')
    .is('deleted_at', null)
    .order('ordre', { ascending: true })

  if (!items || items.length < 2) return

  const idx = items.findIndex((i) => i.id === id)
  if (idx === -1) return

  const swapIdx = direction === 'haut' ? idx - 1 : idx + 1
  if (swapIdx < 0 || swapIdx >= items.length) return

  const current = items[idx]
  const swap    = items[swapIdx]

  await supabase.from('faq_items').update({ ordre: swap.ordre  }).eq('id', current.id)
  await supabase.from('faq_items').update({ ordre: current.ordre }).eq('id', swap.id)

  revalidate()
}

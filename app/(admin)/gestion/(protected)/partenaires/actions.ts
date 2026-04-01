'use server'

import { revalidatePath } from 'next/cache'
import { revalidateTag } from 'next/cache'
import sharp from 'sharp'
import { createClient, createAdminClient } from '@/lib/supabase/server'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ActionState = { error?: string; success?: boolean }

// ---------------------------------------------------------------------------
// Constantes
// ---------------------------------------------------------------------------

const BUCKET = 'site'
const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp']
const MAX_IMAGE_BYTES = 5 * 1024 * 1024

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function revalidate() {
  revalidateTag('admin-partenaires')
  revalidateTag('public-partenaires')
  revalidatePath('/partenaires')
}

async function prepareImageBuffer(file: File): Promise<Buffer> {
  if (!ALLOWED_MIME.includes(file.type)) {
    throw new Error('Format non autorisé. Formats acceptés : JPG, PNG, WebP')
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('Fichier trop volumineux (max 5 Mo)')
  }
  const buffer = Buffer.from(await file.arrayBuffer())
  return sharp(buffer).webp({ quality: 82 }).resize(2000, 2000, { fit: 'inside', withoutEnlargement: true }).toBuffer()
}

async function uploadImage(name: string, buffer: Buffer): Promise<string> {
  const admin = createAdminClient()
  const storagePath = `partenaires/${name}-${Date.now()}.webp`

  const { error } = await admin.storage
    .from(BUCKET)
    .upload(storagePath, buffer, { contentType: 'image/webp', upsert: false })

  if (error) throw new Error("Erreur lors de l'enregistrement de l'image")

  const { data: { publicUrl } } = admin.storage.from(BUCKET).getPublicUrl(storagePath)
  return `${publicUrl}?t=${Date.now()}`
}

// ---------------------------------------------------------------------------
// Créer
// ---------------------------------------------------------------------------

export async function createPartenaire(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const nom         = (formData.get('nom') as string)?.trim()
    const description = (formData.get('description') as string) ?? ''
    const lien        = (formData.get('lien') as string)?.trim() ?? ''
    const published   = formData.get('published') === '1'

    if (!nom) return { error: 'Le nom est obligatoire.' }

    const supabase = createAdminClient()

    const { data: last } = await supabase
      .from('partenaires')
      .select('ordre')
      .is('deleted_at', null)
      .order('ordre', { ascending: false })
      .limit(1)
      .single()

    const ordre = (last?.ordre ?? 0) + 1

    let image = ''
    const imageFile = formData.get('image') as File | null
    if (imageFile && imageFile.size > 0) {
      const buffer = await prepareImageBuffer(imageFile)
      image = await uploadImage(nom.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), buffer)
    }

    const { error } = await supabase
      .from('partenaires')
      .insert({ nom, description, lien, image, ordre, published })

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

export async function updatePartenaire(
  id: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const nom         = (formData.get('nom') as string)?.trim()
    const description = (formData.get('description') as string) ?? ''
    const lien        = (formData.get('lien') as string)?.trim() ?? ''
    const published   = formData.get('published') === '1'

    if (!nom) return { error: 'Le nom est obligatoire.' }

    const supabase = createAdminClient()

    const updates: Record<string, unknown> = { nom, description, lien, published }

    const imageFile = formData.get('image') as File | null
    if (imageFile && imageFile.size > 0) {
      const buffer = await prepareImageBuffer(imageFile)
      updates.image = await uploadImage(nom.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), buffer)
    }

    const { error } = await supabase
      .from('partenaires')
      .update(updates)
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

export async function togglePublishPartenaire(id: string, published: boolean): Promise<void> {
  const supabase = createAdminClient()
  await supabase.from('partenaires').update({ published: !published }).eq('id', id)
  revalidate()
}

// ---------------------------------------------------------------------------
// Supprimer (soft delete)
// ---------------------------------------------------------------------------

export async function deletePartenaire(id: string): Promise<void> {
  const supabase = createAdminClient()
  await supabase.from('partenaires').update({ deleted_at: new Date().toISOString() }).eq('id', id)
  revalidate()
}

// ---------------------------------------------------------------------------
// Réordonner (haut / bas)
// ---------------------------------------------------------------------------

export async function deplacerPartenaire(id: string, direction: 'haut' | 'bas'): Promise<void> {
  const supabase = createAdminClient()

  const { data: items } = await supabase
    .from('partenaires')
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

  await supabase.from('partenaires').update({ ordre: swap.ordre   }).eq('id', current.id)
  await supabase.from('partenaires').update({ ordre: current.ordre }).eq('id', swap.id)

  revalidate()
}

// ---------------------------------------------------------------------------
// Image hero de la page partenaires
// ---------------------------------------------------------------------------

export async function updatePartenairesHero(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const imageFile = formData.get('partenaires_hero_image') as File | null
    if (!imageFile || imageFile.size === 0) {
      return { error: 'Aucune image sélectionnée.' }
    }

    const buffer = await prepareImageBuffer(imageFile)
    const url = await uploadImage('hero', buffer)

    const supabase = createClient()
    await supabase
      .from('parametres')
      .upsert({ cle: 'partenaires_hero_image', valeur: url }, { onConflict: 'cle' })

    revalidate()
    return { success: true }
  } catch (err) {
    return { error: (err as Error).message }
  }
}

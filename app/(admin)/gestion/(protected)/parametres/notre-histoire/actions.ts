'use server'

import { revalidatePath } from 'next/cache'
import sharp from 'sharp'
import { createClient, createAdminClient } from '@/lib/supabase/server'

export type ActionState = { error?: string; success?: boolean }

const BUCKET = 'site'
const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp']
const MAX_IMAGE_BYTES = 5 * 1024 * 1024

async function prepareImageBuffer(file: File): Promise<Buffer> {
  if (!ALLOWED_MIME.includes(file.type)) {
    throw new Error('Format non autorisé. Formats acceptés : JPG, PNG, WebP')
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('Fichier trop volumineux (max 5 Mo)')
  }
  const buffer = Buffer.from(await file.arrayBuffer())
  return sharp(buffer).webp({ quality: 82 }).toBuffer()
}

async function uploadSiteImage(name: string, buffer: Buffer): Promise<string> {
  const admin = createAdminClient()
  const storagePath = `histoire/${name}-${Date.now()}.webp`

  const { error } = await admin.storage
    .from(BUCKET)
    .upload(storagePath, buffer, { contentType: 'image/webp', upsert: false })

  if (error) throw new Error("Erreur lors de l'enregistrement de l'image")

  const { data: { publicUrl } } = admin.storage.from(BUCKET).getPublicUrl(storagePath)
  return `${publicUrl}?t=${Date.now()}`
}

async function upsertParam(cle: string, valeur: string): Promise<void> {
  const supabase = createClient()
  await supabase
    .from('parametres')
    .upsert({ cle, valeur }, { onConflict: 'cle' })
}

export async function updateHistoire(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    // Champs texte
    const textFields: Record<string, string> = {
      histoire_titre:                (formData.get('histoire_titre') as string)?.trim() ?? '',
      histoire_accroche:             (formData.get('histoire_accroche') as string)?.trim() ?? '',
      histoire_texte:                (formData.get('histoire_texte') as string) ?? '',
      histoire_accroche_partenaires: (formData.get('histoire_accroche_partenaires') as string)?.trim() ?? '',
      histoire_vignette_titre:       (formData.get('histoire_vignette_titre') as string)?.trim() ?? '',
      histoire_vignette_accroche:    (formData.get('histoire_vignette_accroche') as string)?.trim() ?? '',
    }

    for (const [cle, valeur] of Object.entries(textFields)) {
      await upsertParam(cle, valeur)
    }

    // Champs image
    const imageFields = [
      { formKey: 'histoire_hero_image',      storageName: 'hero' },
      { formKey: 'histoire_image',           storageName: 'sticky' },
      { formKey: 'histoire_vignette_image',  storageName: 'vignette' },
    ]

    for (const { formKey, storageName } of imageFields) {
      const file = formData.get(formKey) as File | null
      if (file && file.size > 0) {
        const buffer = await prepareImageBuffer(file)
        const url = await uploadSiteImage(storageName, buffer)
        await upsertParam(formKey, url)
      }
    }

    revalidatePath('/notre-histoire')
    revalidatePath('/')
    return { success: true }
  } catch (err) {
    return { error: (err as Error).message }
  }
}

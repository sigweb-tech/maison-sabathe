'use server'

import { redirect } from 'next/navigation'
import { revalidatePath, revalidateTag } from 'next/cache'
import { z } from 'zod'
import sharp from 'sharp'
import { createClient, createAdminClient } from '@/lib/supabase/server'

export type ActionState = {
  errors?: Partial<Record<string, string[]>>
}

// ---------------------------------------------------------------------------
// Image — helpers (même pattern que les produits)
// ---------------------------------------------------------------------------

const ALLOWED_MIME  = ['image/jpeg', 'image/png', 'image/webp']
const MAX_IMG_BYTES = 5 * 1024 * 1024 // 5 Mo
const BUCKET        = 'categories'

async function prepareImageBuffer(file: File): Promise<Buffer> {
  if (!ALLOWED_MIME.includes(file.type)) {
    throw new Error('Format non autorisé. Formats acceptés : JPG, PNG, WebP')
  }
  if (file.size > MAX_IMG_BYTES) {
    throw new Error('Fichier trop volumineux (max 5 Mo)')
  }
  const buffer = Buffer.from(await file.arrayBuffer())
  return sharp(buffer).webp({ quality: 82 }).toBuffer()
}

async function uploadImageBuffer(categorieId: string, buffer: Buffer): Promise<string> {
  const storageClient = createAdminClient()
  const storagePath   = `categories/${categorieId}/main.webp`

  // Suppression préalable — non bloquant si le fichier n'existe pas encore
  await storageClient.storage.from(BUCKET).remove([storagePath])

  const { error: uploadError } = await storageClient.storage
    .from(BUCKET)
    .upload(storagePath, buffer, { contentType: 'image/webp', upsert: false })

  if (uploadError) throw new Error("Erreur lors de l'enregistrement de l'image")

  const { data: { publicUrl } } = storageClient.storage.from(BUCKET).getPublicUrl(storagePath)
  return `${publicUrl}?t=${Date.now()}`
}

// ---------------------------------------------------------------------------
// Slug
// ---------------------------------------------------------------------------

function toSlug(nom: string): string {
  return nom
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

// ---------------------------------------------------------------------------
// Schéma — formulaire catégorie (sans ordre ni mise_en_avant)
// ---------------------------------------------------------------------------

const CategorieSchema = z.object({
  nom:             z.string().min(1, 'Le nom est requis').max(100, 'Maximum 100 caractères'),
  slug:            z
    .string()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Slug invalide — minuscules, chiffres et tirets uniquement')
    .max(120, 'Maximum 120 caractères')
    .optional()
    .or(z.literal('')),
  phrase_accroche: z.string().max(200, 'Maximum 200 caractères').optional().or(z.literal('')),
  published:       z.preprocess((v) => v === 'true' || v === 'on' || v === true, z.boolean()).default(true),
})

// ---------------------------------------------------------------------------
// createCategorie
// ---------------------------------------------------------------------------

export async function createCategorie(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = CategorieSchema.safeParse({
    nom:            formData.get('nom'),
    phrase_accroche: formData.get('phrase_accroche'),
    published:      formData.get('published'),
  })
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors }
  }

  // Préparer l'image en mémoire avant l'insertion
  const imageFile = formData.get('image') as File | null
  const hasImage  = imageFile && imageFile.size > 0
  let imageBuffer: Buffer | null = null

  if (hasImage) {
    try {
      imageBuffer = await prepareImageBuffer(imageFile)
    } catch (err) {
      return { errors: { image: [(err as Error).message] } }
    }
  }

  const supabase = createClient()
  const { data: newCategorie, error } = await supabase
    .from('categories')
    .insert({
      nom:             parsed.data.nom,
      slug:            toSlug(parsed.data.nom),
      phrase_accroche: parsed.data.phrase_accroche || null,
      published:       parsed.data.published,
    })
    .select('id')
    .single()

  if (error) {
    if (error.code === '23505') {
      return { errors: { nom: ['Une catégorie avec ce nom existe déjà'] } }
    }
    return { errors: { general: ['Erreur lors de la création. Veuillez réessayer.'] } }
  }

  // Upload image — si échec : rollback par soft-delete
  if (imageBuffer && newCategorie) {
    try {
      const imageUrl = await uploadImageBuffer(newCategorie.id, imageBuffer)
      await supabase.from('categories').update({ image: imageUrl }).eq('id', newCategorie.id)
    } catch {
      await supabase
        .from('categories')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', newCategorie.id)
      return { errors: { image: ["Erreur lors de l'upload de l'image. Veuillez réessayer."] } }
    }
  }

  revalidateTag('admin-categories')
  revalidatePath('/gestion/categories')
  revalidatePath('/nos-produits')
  revalidatePath('/')
  redirect('/gestion/categories')
}

// ---------------------------------------------------------------------------
// updateCategorie
// ---------------------------------------------------------------------------

export async function updateCategorie(
  id: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = CategorieSchema.safeParse({
    nom:             formData.get('nom'),
    slug:            formData.get('slug') ?? undefined,
    phrase_accroche: formData.get('phrase_accroche'),
    published:       formData.get('published'),
  })
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors }
  }

  // Upload nouvelle image si présente
  const imageFile = formData.get('image') as File | null
  const hasNewImage = imageFile && imageFile.size > 0
  let imageUpdate: { image?: string } = {}

  if (hasNewImage) {
    try {
      const buffer = await prepareImageBuffer(imageFile)
      const imageUrl = await uploadImageBuffer(id, buffer)
      imageUpdate = { image: imageUrl }
    } catch (err) {
      return { errors: { image: [(err as Error).message] } }
    }
  }

  const supabase = createClient()
  const { error } = await supabase
    .from('categories')
    .update({
      nom:             parsed.data.nom,
      slug:            parsed.data.slug || toSlug(parsed.data.nom),
      phrase_accroche: parsed.data.phrase_accroche || null,
      published:       parsed.data.published,
      ...imageUpdate,
    })
    .eq('id', id)
    .is('deleted_at', null)

  if (error) {
    if (error.code === '23505') {
      if (error.message.includes('slug')) {
        return { errors: { slug: ['Ce slug est déjà utilisé par une autre catégorie'] } }
      }
      return { errors: { nom: ['Une catégorie avec ce nom existe déjà'] } }
    }
    return { errors: { general: ['Erreur lors de la mise à jour. Veuillez réessayer.'] } }
  }

  revalidateTag('admin-categories')
  revalidatePath('/gestion/categories')
  revalidatePath('/nos-produits')
  revalidatePath('/')
  redirect('/gestion/categories')
}

// ---------------------------------------------------------------------------
// deleteImageCategorie
// ---------------------------------------------------------------------------

export async function deleteImageCategorie(categorieId: string): Promise<void> {
  const storageClient = createAdminClient()
  const supabase      = createClient()

  await storageClient.storage
    .from(BUCKET)
    .remove([`categories/${categorieId}/main.webp`])

  await supabase
    .from('categories')
    .update({ image: null })
    .eq('id', categorieId)
    .is('deleted_at', null)

  revalidateTag('admin-categories')
  revalidatePath('/gestion/categories')
  revalidatePath('/nos-produits')
  revalidatePath('/')
  redirect(`/gestion/categories/${categorieId}/modifier`)
}

// ---------------------------------------------------------------------------
// updateCategorieMiseEnAvant — appelée depuis la liste (quota max 3)
// ---------------------------------------------------------------------------

export type MiseEnAvantState = { error?: string }

export async function updateCategorieMiseEnAvant(
  id: string,
  mise_en_avant: boolean,
  _prevState: MiseEnAvantState,
  _formData: FormData
): Promise<MiseEnAvantState> {
  const supabase = createClient()

  if (mise_en_avant) {
    // Vérifier le quota
    const { data: featured } = await supabase
      .from('categories')
      .select('mise_en_avant_ordre')
      .eq('mise_en_avant', true)
      .is('deleted_at', null)
      .order('mise_en_avant_ordre', { ascending: true })

    if ((featured ?? []).length >= 3) {
      return { error: "Maximum 3 blocs à la une. Retirez-en un avant d'en ajouter un autre." }
    }

    // Assigner le prochain ordre
    const maxOrdre = Math.max(0, ...(featured ?? []).map(f => f.mise_en_avant_ordre ?? 0))
    await supabase
      .from('categories')
      .update({ mise_en_avant: true, mise_en_avant_ordre: maxOrdre + 1 })
      .eq('id', id)
      .is('deleted_at', null)
  } else {
    // Retirer et compacter les ordres restants
    const { data: current } = await supabase
      .from('categories')
      .select('mise_en_avant_ordre')
      .eq('id', id)
      .is('deleted_at', null)
      .single()

    await supabase
      .from('categories')
      .update({ mise_en_avant: false, mise_en_avant_ordre: null })
      .eq('id', id)
      .is('deleted_at', null)

    // Compacter : décaler les items dont l'ordre était supérieur
    if (current?.mise_en_avant_ordre != null) {
      const { data: remaining } = await supabase
        .from('categories')
        .select('id, mise_en_avant_ordre')
        .eq('mise_en_avant', true)
        .is('deleted_at', null)
        .order('mise_en_avant_ordre', { ascending: true })

      await Promise.all(
        (remaining ?? []).map((c, i) =>
          supabase
            .from('categories')
            .update({ mise_en_avant_ordre: i + 1 })
            .eq('id', c.id)
            .is('deleted_at', null)
        )
      )
    }
  }

  revalidateTag('admin-categories')
  revalidatePath('/gestion/categories')
  revalidatePath('/')
  return {}
}

// ---------------------------------------------------------------------------
// reorderCategorieMiseEnAvant — réordonne les blocs à la une (accueil)
// ---------------------------------------------------------------------------

export async function reorderCategorieMiseEnAvant(
  id: string,
  direction: 'gauche' | 'droite'
): Promise<void> {
  const supabase = createClient()

  // Charger tous les items à la une triés par mise_en_avant_ordre
  const { data: featured } = await supabase
    .from('categories')
    .select('id, mise_en_avant_ordre')
    .eq('mise_en_avant', true)
    .is('deleted_at', null)
    .order('mise_en_avant_ordre', { ascending: true })

  if (!featured || featured.length === 0) return

  const idx = featured.findIndex(c => c.id === id)
  if (idx === -1) return

  const swapIdx = direction === 'gauche' ? idx - 1 : idx + 1
  if (swapIdx < 0 || swapIdx >= featured.length) return

  const liste = [...featured]
  ;[liste[idx], liste[swapIdx]] = [liste[swapIdx], liste[idx]]

  await Promise.all(
    liste.map((c, i) =>
      supabase
        .from('categories')
        .update({ mise_en_avant_ordre: i + 1 })
        .eq('id', c.id)
        .is('deleted_at', null)
    )
  )

  revalidateTag('admin-categories')
  revalidatePath('/gestion/categories')
  revalidatePath('/')
}

// ---------------------------------------------------------------------------
// deplacerCategorie — échange l'ordre avec la catégorie voisine
// ---------------------------------------------------------------------------

export async function deplacerCategorie(
  id: string,
  direction: 'haut' | 'bas'
): Promise<void> {
  const supabase = createClient()

  const { data: current } = await supabase
    .from('categories')
    .select('ordre')
    .eq('id', id)
    .is('deleted_at', null)
    .single()

  if (!current) return

  // Trouver la catégorie voisine dans la direction demandée
  const query = supabase
    .from('categories')
    .select('id, ordre')
    .is('deleted_at', null)

  const { data: voisin } = await (direction === 'haut'
    ? query.lt('ordre', current.ordre).order('ordre', { ascending: false }).limit(1)
    : query.gt('ordre', current.ordre).order('ordre', { ascending: true }).limit(1))

  if (!voisin || voisin.length === 0) return

  const neighbor = voisin[0]

  // Échanger les deux valeurs ordre en parallèle
  await Promise.all([
    supabase.from('categories').update({ ordre: neighbor.ordre }).eq('id', id).is('deleted_at', null),
    supabase.from('categories').update({ ordre: current.ordre }).eq('id', neighbor.id).is('deleted_at', null),
  ])

  revalidateTag('admin-categories')
  revalidatePath('/gestion/categories')
  revalidatePath('/nos-produits')
  revalidatePath('/')
}

// ---------------------------------------------------------------------------
// deleteCategorie
// ---------------------------------------------------------------------------

export async function deleteCategorie(id: string): Promise<void> {
  const supabase = createClient()

  await supabase
    .from('categories')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id)

  revalidateTag('admin-categories')
  revalidatePath('/gestion/categories')
  revalidatePath('/nos-produits')
  revalidatePath('/')
}

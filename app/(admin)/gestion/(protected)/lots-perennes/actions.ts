'use server'

import { redirect } from 'next/navigation'
import { revalidatePath, revalidateTag } from 'next/cache'
import { z } from 'zod'
import sharp from 'sharp'
import { createClient, createAdminClient } from '@/lib/supabase/server'
import type { ImageGalerie } from '@/types/database'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type MiseEnAvantState = { error?: string }
export type ActionState = { errors?: Partial<Record<string, string[]>> }
export type ImageActionState = { error?: string; success?: boolean }

// ---------------------------------------------------------------------------
// Constantes image
// ---------------------------------------------------------------------------

const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp']
const MAX_IMAGE_BYTES = 5 * 1024 * 1024 // 5 Mo
const BUCKET = 'lots-perennes'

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

async function uploadImageBuffer(lotId: string, buffer: Buffer): Promise<string> {
  const admin = createAdminClient()
  const storagePath = `${lotId}/${Date.now()}.webp`

  const { error } = await admin.storage
    .from(BUCKET)
    .upload(storagePath, buffer, { contentType: 'image/webp', upsert: false })

  if (error) throw new Error("Erreur lors de l'enregistrement de l'image")

  const { data: { publicUrl } } = admin.storage.from(BUCKET).getPublicUrl(storagePath)
  return `${publicUrl}?t=${Date.now()}`
}

async function deleteFromStorage(url: string): Promise<void> {
  try {
    const clean = url.split('?')[0]
    const marker = `/${BUCKET}/`
    const idx = clean.indexOf(marker)
    if (idx === -1) return
    const storagePath = clean.substring(idx + marker.length)
    const admin = createAdminClient()
    await admin.storage.from(BUCKET).remove([storagePath])
  } catch {
    // Non-bloquant
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function stripHtmlToText(raw: string): string {
  return raw
    .replace(/<\/p>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function toSlug(nom: string): string {
  return nom
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/**
 * Génère un slug unique en incrémentant un suffixe numérique si nécessaire.
 * Utilisé uniquement en création (le slug auto-généré ne peut pas être corrigé par l'utilisateur).
 */
async function uniqueSlug(
  supabase: ReturnType<typeof createClient>,
  base: string
): Promise<string> {
  let candidate = base
  for (let i = 2; i <= 20; i++) {
    const { count } = await supabase
      .from('lots_perennes')
      .select('id', { count: 'exact', head: true })
      .eq('slug', candidate)
      .is('deleted_at', null)
    if ((count ?? 0) === 0) return candidate
    candidate = `${base}-${i}`
  }
  // Fallback ultime très improbable
  return `${base}-${Date.now()}`
}

function revalidateAll() {
  revalidateTag('admin-lots-perennes')
  revalidatePath('/gestion/lots-perennes')
  revalidatePath('/lots-perennes')
  revalidatePath('/lot-perenne/[slug]', 'page')
  revalidatePath('/')
}

// ---------------------------------------------------------------------------
// Schémas Zod
// ---------------------------------------------------------------------------

const CaracteristiqueSchema = z.object({
  label: z.string().min(1, 'Label requis'),
  valeur: z.string().min(1, 'Valeur requise'),
})

const SousOptionSchema = z.object({
  label: z.string().min(1, 'Label requis'),
  prix: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
    z.number().min(0, 'Prix invalide').nullable()
  ),
})

const OptionSchema = z.object({
  label: z.string().min(1, "Nom de l'option requis"),
  sousOptions: z.array(SousOptionSchema),
})

function parseJson<T>(schema: z.ZodType<T>, filterEmpty?: (item: unknown) => boolean) {
  return z.preprocess((v) => {
    if (typeof v !== 'string') return []
    try {
      const arr = JSON.parse(v)
      if (!Array.isArray(arr)) return []
      return filterEmpty ? arr.filter((item) => !filterEmpty(item)) : arr
    } catch { return [] }
  }, schema)
}

const LotPereenneSchema = z
  .object({
    nom: z.string().min(1, 'Le nom est requis').max(200, 'Maximum 200 caractères'),
    slug: z
      .string()
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Slug invalide — minuscules, chiffres et tirets uniquement')
      .optional()
      .or(z.literal('')),
    phrase_accroche: z.string().max(200, 'Maximum 200 caractères').optional().or(z.literal('')),
    description: z.string().optional().or(z.literal('')),
    composition: z.string().optional().or(z.literal('')),
    prix_min: z.preprocess(
      (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
      z.number().min(0, 'Prix invalide').nullable()
    ),
    prix_max: z.preprocess(
      (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
      z.number().min(0, 'Prix invalide').nullable()
    ),
    caracteristiques: parseJson(
      z.array(CaracteristiqueSchema),
      (item) => {
        const i = item as { label?: string }
        return typeof i?.label !== 'string' || i.label.trim() === ''
      }
    ),
    informations: parseJson(
      z.array(z.string()),
      (item) => typeof item !== 'string' || (item as string).trim() === ''
    ),
    options: parseJson(
      z.array(OptionSchema),
      (item) => {
        const i = item as { label?: string }
        return typeof i?.label !== 'string' || i.label.trim() === ''
      }
    ),
    en_stock: z
      .preprocess((v) => v === 'true' || v === 'on' || v === true, z.boolean())
      .default(true),
    mise_en_avant: z
      .preprocess((v) => v === 'true' || v === 'on' || v === true, z.boolean())
      .default(false),
    published: z
      .preprocess((v) => v === 'true' || v === 'on' || v === true, z.boolean())
      .default(true),
  })
  .refine(
    (d) => d.prix_max == null || d.prix_min == null || d.prix_max >= d.prix_min,
    { message: 'Le prix max doit être supérieur ou égal au prix min', path: ['prix_max'] }
  )

function extractRaw(formData: FormData) {
  return {
    nom: formData.get('nom'),
    slug: formData.get('slug'),
    phrase_accroche: formData.get('phrase_accroche'),
    description: formData.get('description'),
    composition: formData.get('composition'),
    prix_min: formData.get('prix_min'),
    prix_max: formData.get('prix_max'),
    caracteristiques: formData.get('caracteristiques'),
    informations: formData.get('informations'),
    options: formData.get('options'),
    en_stock: formData.get('en_stock'),
    mise_en_avant: formData.get('mise_en_avant'),
    published: formData.get('published'),
  }
}

function buildPayload(data: z.infer<typeof LotPereenneSchema>, slug: string) {
  // Trim + filtrage défensif des tableaux (lignes vides, espaces parasites)
  const caracteristiques = data.caracteristiques
    .map((c) => ({ label: c.label.trim(), valeur: c.valeur.trim() }))
    .filter((c) => c.label && c.valeur)

  const informations = data.informations
    .map((s) => s.trim())
    .filter(Boolean)

  const options = data.options
    .map((o) => ({
      label: o.label.trim(),
      sousOptions: o.sousOptions
        .map((s) => ({ label: s.label.trim(), prix: s.prix }))
        .filter((s) => s.label),
    }))
    .filter((o) => o.label)

  return {
    nom: data.nom.trim(),
    slug,
    phrase_accroche: data.phrase_accroche?.trim() || null,
    description: data.description ? stripHtmlToText(data.description).trim() || null : null,
    composition: data.composition?.trim() || null,
    prix_min: data.prix_min,
    prix_max: data.prix_max,
    caracteristiques: caracteristiques.length > 0 ? caracteristiques : null,
    informations: informations.length > 0 ? informations : null,
    options: options.length > 0 ? options : null,
    en_stock: data.en_stock,
    mise_en_avant: data.mise_en_avant,
    published: data.published,
  }
}

async function checkMiseEnAvantQuota(
  supabase: ReturnType<typeof createClient>,
  excludeId?: string
): Promise<boolean> {
  let query = supabase
    .from('lots_perennes')
    .select('id', { count: 'exact', head: true })
    .eq('mise_en_avant', true)
    .is('deleted_at', null)

  if (excludeId) query = query.neq('id', excludeId)

  const { count } = await query
  return (count ?? 0) >= 3
}

// ---------------------------------------------------------------------------
// Mise en avant (existant — conservé tel quel)
// ---------------------------------------------------------------------------

export async function updateLotPerenneMiseEnAvant(
  id: string,
  mise_en_avant: boolean,
  _prevState: MiseEnAvantState,
  _formData: FormData
): Promise<MiseEnAvantState> {
  const supabase = createClient()

  if (mise_en_avant) {
    // Vérifier le quota
    const { data: featured } = await supabase
      .from('lots_perennes')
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
      .from('lots_perennes')
      .update({ mise_en_avant: true, mise_en_avant_ordre: maxOrdre + 1 })
      .eq('id', id)
      .is('deleted_at', null)
  } else {
    // Retirer et compacter les ordres restants
    await supabase
      .from('lots_perennes')
      .update({ mise_en_avant: false, mise_en_avant_ordre: null })
      .eq('id', id)
      .is('deleted_at', null)

    const { data: remaining } = await supabase
      .from('lots_perennes')
      .select('id, mise_en_avant_ordre')
      .eq('mise_en_avant', true)
      .is('deleted_at', null)
      .order('mise_en_avant_ordre', { ascending: true })

    await Promise.all(
      (remaining ?? []).map((l, i) =>
        supabase
          .from('lots_perennes')
          .update({ mise_en_avant_ordre: i + 1 })
          .eq('id', l.id)
          .is('deleted_at', null)
      )
    )
  }

  revalidateTag('admin-lots-perennes')
  revalidatePath('/gestion/lots-perennes')
  revalidatePath('/')
  return {}
}

// ---------------------------------------------------------------------------
// reorderLotPerenneMiseEnAvant — réordonne les blocs à la une (accueil)
// ---------------------------------------------------------------------------

export async function reorderLotPerenneMiseEnAvant(
  id: string,
  direction: 'gauche' | 'droite'
): Promise<void> {
  const supabase = createClient()

  const { data: featured } = await supabase
    .from('lots_perennes')
    .select('id, mise_en_avant_ordre')
    .eq('mise_en_avant', true)
    .is('deleted_at', null)
    .order('mise_en_avant_ordre', { ascending: true })

  if (!featured || featured.length === 0) return

  const idx = featured.findIndex(l => l.id === id)
  if (idx === -1) return

  const swapIdx = direction === 'gauche' ? idx - 1 : idx + 1
  if (swapIdx < 0 || swapIdx >= featured.length) return

  const liste = [...featured]
  ;[liste[idx], liste[swapIdx]] = [liste[swapIdx], liste[idx]]

  await Promise.all(
    liste.map((l, i) =>
      supabase
        .from('lots_perennes')
        .update({ mise_en_avant_ordre: i + 1 })
        .eq('id', l.id)
        .is('deleted_at', null)
    )
  )

  revalidateTag('admin-lots-perennes')
  revalidatePath('/gestion/lots-perennes')
  revalidatePath('/')
}

// ---------------------------------------------------------------------------
// Publication rapide (depuis la liste)
// ---------------------------------------------------------------------------

export async function toggleLotPereennePublished(
  id: string,
  published: boolean
): Promise<void> {
  const supabase = createClient()
  await supabase.from('lots_perennes').update({ published }).eq('id', id).is('deleted_at', null)
  revalidateAll()
}

// ---------------------------------------------------------------------------
// Création
// ---------------------------------------------------------------------------

export async function createLotPerenne(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = LotPereenneSchema.safeParse(extractRaw(formData))
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors }
  }

  const { data } = parsed
  const supabase = createClient()

  // Slug unique — auto-généré depuis le nom si non fourni (création)
  const slugBase = (formData.get('slug') as string)?.trim() || toSlug(data.nom.trim())
  const slug = await uniqueSlug(supabase, slugBase)

  // Quota mise en avant
  if (data.mise_en_avant) {
    const quota = await checkMiseEnAvantQuota(supabase)
    if (quota) {
      return { errors: { mise_en_avant: ["Maximum 3 lots à la une. Retirez-en un avant d'en activer un autre."] } }
    }
  }

  // Ordre auto : max actuel + 1
  const { data: maxRow } = await supabase
    .from('lots_perennes')
    .select('ordre')
    .is('deleted_at', null)
    .order('ordre', { ascending: false })
    .limit(1)
    .single()
  const nextOrdre = (maxRow?.ordre ?? 0) + 1

  // Préparer les images en avance (avant toute écriture BDD)
  const imageFiles = (formData.getAll('images') as File[]).filter((f) => f.size > 0)
  const imageBuffers: Buffer[] = []
  for (const file of imageFiles) {
    try {
      imageBuffers.push(await prepareImageBuffer(file))
    } catch (err) {
      return { errors: { general: [(err as Error).message] } }
    }
  }

  const { data: newLot, error } = await supabase
    .from('lots_perennes')
    .insert({ ...buildPayload(data, slug), images: null, ordre: nextOrdre })
    .select('id')
    .single()

  if (error) {
    if (error.code === '23505') {
      return { errors: { nom: ['Un lot avec ce nom ou ce slug existe déjà'] } }
    }
    return { errors: { general: ['Erreur lors de la création. Veuillez réessayer.'] } }
  }

  // Upload images (non-bloquant par image, erreur partielle acceptable)
  if (imageBuffers.length > 0 && newLot) {
    const images: ImageGalerie[] = []
    for (const buffer of imageBuffers) {
      try {
        const url = await uploadImageBuffer(newLot.id, buffer)
        images.push({ url, legende: '' })
      } catch {
        // Image manquante non bloquante
      }
    }
    if (images.length > 0) {
      await supabase
        .from('lots_perennes')
        .update({ images })
        .eq('id', newLot.id)
    }
  }

  revalidateAll()
  redirect(`/gestion/lots-perennes/${newLot.id}/edit`)
}

// ---------------------------------------------------------------------------
// Mise à jour (ne touche pas au champ `images`)
// ---------------------------------------------------------------------------

export async function updateLotPerenne(
  id: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = LotPereenneSchema.safeParse(extractRaw(formData))
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors }
  }

  const { data } = parsed
  const supabase = createClient()
  const slug = (formData.get('slug') as string)?.trim() || toSlug(data.nom.trim())

  // Quota mise en avant (en excluant le lot actuel)
  if (data.mise_en_avant) {
    const quota = await checkMiseEnAvantQuota(supabase, id)
    if (quota) {
      return { errors: { mise_en_avant: ["Maximum 3 lots à la une. Retirez-en un avant d'en activer un autre."] } }
    }
  }

  const { error } = await supabase
    .from('lots_perennes')
    // `images` non inclus dans buildPayload — géré exclusivement par les actions image
    .update(buildPayload(data, slug))
    .eq('id', id)
    .is('deleted_at', null)

  if (error) {
    if (error.code === '23505') {
      return { errors: { nom: ['Un lot avec ce nom ou ce slug existe déjà'] } }
    }
    return { errors: { general: ['Erreur lors de la mise à jour. Veuillez réessayer.'] } }
  }

  revalidateAll()
  redirect('/gestion/lots-perennes')
}

// ---------------------------------------------------------------------------
// Suppression (soft delete)
// ---------------------------------------------------------------------------

export async function deleteLotPerenne(id: string): Promise<void> {
  const supabase = createClient()
  await supabase
    .from('lots_perennes')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id)
  revalidateAll()
}

// ---------------------------------------------------------------------------
// Ordre (boutons monter / descendre dans la liste)
// ---------------------------------------------------------------------------

export async function deplacerLotPerenne(
  id: string,
  direction: 'haut' | 'bas'
): Promise<void> {
  const supabase = createClient()

  // Charger tous les lots dans l'ordre d'affichage réel (ordre ASC, id ASC)
  const { data: tous } = await supabase
    .from('lots_perennes')
    .select('id, ordre')
    .is('deleted_at', null)
    .order('ordre', { ascending: true })
    .order('id',    { ascending: true })

  if (!tous || tous.length === 0) return

  const idx = tous.findIndex((l) => l.id === id)
  if (idx === -1) return

  const swapIdx = direction === 'haut' ? idx - 1 : idx + 1
  if (swapIdx < 0 || swapIdx >= tous.length) return

  const item     = tous[idx]
  const neighbor = tous[swapIdx]

  // Échange uniquement les 2 items concernés (2 requêtes au lieu de N)
  const [newItemOrdre, newNeighborOrdre] =
    item.ordre !== neighbor.ordre
      ? [neighbor.ordre, item.ordre]
      : [swapIdx + 1, idx + 1]

  await Promise.all([
    supabase.from('lots_perennes').update({ ordre: newItemOrdre }).eq('id', item.id).is('deleted_at', null),
    supabase.from('lots_perennes').update({ ordre: newNeighborOrdre }).eq('id', neighbor.id).is('deleted_at', null),
  ])

  revalidateTag('admin-lots-perennes')
  revalidatePath('/gestion/lots-perennes')
  revalidatePath('/lots-perennes')
  revalidatePath('/')
}

// ---------------------------------------------------------------------------
// Gestion d'images (mode édition)
// ---------------------------------------------------------------------------

export async function addImageLotPerenne(
  lotId: string,
  _prevState: ImageActionState,
  formData: FormData
): Promise<ImageActionState> {
  const file = formData.get('image') as File | null
  if (!file || file.size === 0) return { error: 'Aucun fichier sélectionné' }

  let buffer: Buffer
  try {
    buffer = await prepareImageBuffer(file)
  } catch (err) {
    return { error: (err as Error).message }
  }

  const supabase = createClient()
  const { data: lot } = await supabase
    .from('lots_perennes')
    .select('images')
    .eq('id', lotId)
    .is('deleted_at', null)
    .single()

  if (!lot) return { error: 'Lot introuvable' }

  let url: string
  try {
    url = await uploadImageBuffer(lotId, buffer)
  } catch (err) {
    return { error: (err as Error).message }
  }

  const legende = (formData.get('legende') as string)?.trim() ?? ''
  const current: ImageGalerie[] = Array.isArray(lot.images) ? (lot.images as ImageGalerie[]) : []
  const updated: ImageGalerie[] = [...current, { url, legende }]

  await supabase
    .from('lots_perennes')
    .update({ images: updated })
    .eq('id', lotId)
    .is('deleted_at', null)

  revalidateAll()
  return { success: true }
}

export async function removeImageLotPerenne(
  lotId: string,
  _formData: FormData
): Promise<void> {
  const imageUrl = (_formData.get('imageUrl') as string) ?? ''
  if (!imageUrl) return

  const supabase = createClient()
  const { data: lot } = await supabase
    .from('lots_perennes')
    .select('images')
    .eq('id', lotId)
    .is('deleted_at', null)
    .single()

  if (!lot) return

  const current: ImageGalerie[] = Array.isArray(lot.images) ? (lot.images as ImageGalerie[]) : []
  const updated = current.filter((img) => img.url !== imageUrl)

  await supabase
    .from('lots_perennes')
    .update({ images: updated })
    .eq('id', lotId)
    .is('deleted_at', null)

  await deleteFromStorage(imageUrl)

  revalidateAll()
  redirect(`/gestion/lots-perennes/${lotId}/edit`)
}

export async function updateLegendeImage(
  lotId: string,
  _formData: FormData
): Promise<void> {
  const imageUrl = (_formData.get('imageUrl') as string) ?? ''
  const legende = (_formData.get('legende') as string)?.trim() ?? ''
  if (!imageUrl) return

  const supabase = createClient()
  const { data: lot } = await supabase
    .from('lots_perennes')
    .select('images')
    .eq('id', lotId)
    .is('deleted_at', null)
    .single()

  if (!lot) return

  const current: ImageGalerie[] = Array.isArray(lot.images) ? (lot.images as ImageGalerie[]) : []
  const updated = current.map((img) =>
    img.url === imageUrl ? { ...img, legende } : img
  )

  await supabase
    .from('lots_perennes')
    .update({ images: updated })
    .eq('id', lotId)
    .is('deleted_at', null)

  revalidatePath(`/gestion/lots-perennes/${lotId}/edit`)
  revalidatePath('/lot-perenne/[slug]', 'page')
  redirect(`/gestion/lots-perennes/${lotId}/edit`)
}

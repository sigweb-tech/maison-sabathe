'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import sharp from 'sharp'
import { createClient, createAdminClient } from '@/lib/supabase/server'

// ---------------------------------------------------------------------------
// Image — constantes et helper
// ---------------------------------------------------------------------------

const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp']
const MAX_IMAGE_BYTES = 5 * 1024 * 1024 // 5 Mo

// Étape 1 : validation + conversion WebP (ne touche pas à la BDD ni au storage)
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

// Étape 2 : upload du buffer déjà converti (delete explicite avant upload pour éviter les conflits upsert)
async function uploadImageBuffer(produitId: string, buffer: Buffer): Promise<string> {
  const storageClient = createAdminClient()
  const storagePath = `produits/${produitId}/main.webp`

  // Suppression préalable — non bloquant si le fichier n'existe pas encore
  const { error: removeError } = await storageClient.storage
    .from('produits')
    .remove([storagePath])
  if (removeError) {
    // Non bloquant — fichier absent lors de la première création
  }

  const { error: uploadError } = await storageClient.storage
    .from('produits')
    .upload(storagePath, buffer, { contentType: 'image/webp', upsert: false })

  if (uploadError) throw new Error("Erreur lors de l'enregistrement de l'image")

  const {
    data: { publicUrl },
  } = storageClient.storage.from('produits').getPublicUrl(storagePath)

  // Cache-buster pour forcer le rechargement CDN
  return `${publicUrl}?t=${Date.now()}`
}

export type ActionState = {
  errors?: Partial<Record<string, string[]>>
}

// ---------------------------------------------------------------------------
// Sous-schémas JSON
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

function parseJson<T>(schema: z.ZodType<T>) {
  return z.preprocess((v) => {
    if (typeof v !== 'string') return []
    try {
      return JSON.parse(v)
    } catch {
      return []
    }
  }, schema)
}

// ---------------------------------------------------------------------------
// Schéma principal
// ---------------------------------------------------------------------------

const ProduitSchema = z
  .object({
    nom: z.string().min(1, 'Le nom est requis').max(200, 'Maximum 200 caractères'),
    categorie_id: z.string().uuid('Catégorie invalide'),
    phrase_accroche: z.string().max(200, 'Maximum 200 caractères').optional().or(z.literal('')),
    description: z.string().optional().or(z.literal('')),
    type_prix: z.enum(['fixe', 'a_partir_de', 'fourchette'], {
      errorMap: () => ({ message: 'Type de prix invalide' }),
    }),
    prix_min: z.preprocess(
      (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
      z.number().min(0, 'Prix invalide').nullable()
    ),
    prix_max: z.preprocess(
      (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
      z.number().min(0, 'Prix invalide').nullable()
    ),
    caracteristiques: parseJson(z.array(CaracteristiqueSchema)),
    informations: parseJson(z.array(z.string().min(1, 'Le texte ne peut pas être vide'))),
    options: parseJson(z.array(OptionSchema)),
    published: z.preprocess((v) => v === 'true' || v === 'on' || v === true, z.boolean()).default(true),
    en_stock: z.preprocess((v) => v === 'true' || v === 'on' || v === true, z.boolean()).default(true),
  })
  .refine(
    (d) => {
      if (d.type_prix === 'fixe' || d.type_prix === 'a_partir_de') return d.prix_min != null
      return true
    },
    { message: 'Le prix est requis', path: ['prix_min'] }
  )
  .refine(
    (d) => {
      if (d.type_prix !== 'fourchette') return true
      return d.prix_min != null && d.prix_max != null
    },
    { message: 'Les deux prix sont requis pour une fourchette', path: ['prix_min'] }
  )
  .refine(
    (d) => {
      if (d.type_prix !== 'fourchette') return true
      if (d.prix_min == null || d.prix_max == null) return true
      return d.prix_max > d.prix_min
    },
    { message: 'Le prix maximum doit être supérieur au prix minimum', path: ['prix_max'] }
  )

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Convertit un texte potentiellement HTML (issu d'une ancienne migration) en texte brut.
 * Remplace les balises de blocs par des sauts de ligne, supprime le reste.
 */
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

function extractRaw(formData: FormData) {
  return {
    nom: formData.get('nom'),
    categorie_id: formData.get('categorie_id'),
    phrase_accroche: formData.get('phrase_accroche'),
    description: formData.get('description'),
    type_prix: formData.get('type_prix'),
    prix_min: formData.get('prix_min'),
    prix_max: formData.get('prix_max'),
    caracteristiques: formData.get('caracteristiques'),
    informations: formData.get('informations'),
    options: formData.get('options'),
    published: formData.get('published'),
    en_stock: formData.get('en_stock'),
  }
}

function buildPayload(data: z.infer<typeof ProduitSchema>, nom: string) {
  return {
    nom,
    slug: toSlug(nom),
    categorie_id: data.categorie_id,
    phrase_accroche: data.phrase_accroche || null,
    description: data.description ? stripHtmlToText(data.description) || null : null,
    type_prix: data.type_prix,
    prix_min: data.prix_min,
    // prix_max n'a de sens qu'en mode fourchette
    prix_max: data.type_prix === 'fourchette' ? data.prix_max : null,
    caracteristiques: data.caracteristiques.length > 0 ? data.caracteristiques : null,
    informations: data.informations.length > 0 ? data.informations : null,
    options: data.options.length > 0 ? data.options : null,
    published: data.published,
    en_stock: data.en_stock,
  }
}

// ---------------------------------------------------------------------------
// Server Actions
// ---------------------------------------------------------------------------

export async function createProduit(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = ProduitSchema.safeParse(extractRaw(formData))
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors }
  }

  // Préparer l'image en mémoire AVANT l'insertion — échec immédiat sans effet sur la BDD
  const imageFile = formData.get('image') as File | null
  const hasImage = imageFile && imageFile.size > 0
  let imageBuffer: Buffer | null = null

  if (hasImage) {
    try {
      imageBuffer = await prepareImageBuffer(imageFile)
    } catch (err) {
      return { errors: { image: [(err as Error).message] } }
    }
  }

  const supabase = createClient()
  const { data: newProduit, error } = await supabase
    .from('produits')
    .insert(buildPayload(parsed.data, parsed.data.nom))
    .select('id')
    .single()

  if (error) {
    if (error.code === '23505') {
      return { errors: { nom: ['Un produit avec ce nom existe déjà'] } }
    }
    return { errors: { general: ['Erreur lors de la création. Veuillez réessayer.'] } }
  }

  // Upload — si échec : rollback du produit par soft-delete
  if (imageBuffer && newProduit) {
    try {
      const imageUrl = await uploadImageBuffer(newProduit.id, imageBuffer)
      await supabase.from('produits').update({ image: imageUrl }).eq('id', newProduit.id)
    } catch {
      await supabase
        .from('produits')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', newProduit.id)
      return { errors: { image: ["Erreur lors de l'upload de l'image. Veuillez réessayer."] } }
    }
  }

  revalidatePath('/gestion/produits')
  revalidatePath('/nos-produits')
  redirect('/gestion/produits')
}

export async function updateProduit(
  id: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = ProduitSchema.safeParse(extractRaw(formData))
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors }
  }

  // Upload de la nouvelle image si présente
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
    .from('produits')
    .update({ ...buildPayload(parsed.data, parsed.data.nom), ...imageUpdate })
    .eq('id', id)
    .is('deleted_at', null)

  if (error) {
    if (error.code === '23505') {
      return { errors: { nom: ['Un produit avec ce nom existe déjà'] } }
    }
    return { errors: { general: ['Erreur lors de la mise à jour. Veuillez réessayer.'] } }
  }

  revalidatePath('/gestion/produits')
  revalidatePath('/nos-produits')
  redirect('/gestion/produits')
}

export async function deleteImageProduit(produitId: string): Promise<void> {
  const storageClient = createAdminClient()
  const supabase = createClient()

  // Suppression Storage (non-bloquant si fichier absent)
  await storageClient.storage
    .from('produits')
    .remove([`produits/${produitId}/main.webp`])

  await supabase
    .from('produits')
    .update({ image: null })
    .eq('id', produitId)
    .is('deleted_at', null)

  revalidatePath('/gestion/produits')
  revalidatePath('/nos-produits')
  redirect(`/gestion/produits/${produitId}/modifier`)
}

export async function deplacerProduit(
  id: string,
  direction: 'haut' | 'bas'
): Promise<void> {
  const supabase = createClient()

  // Récupérer la catégorie du produit
  const { data: current } = await supabase
    .from('produits')
    .select('categorie_id')
    .eq('id', id)
    .is('deleted_at', null)
    .single()

  if (!current) return

  // Charger tous les produits de la catégorie triés (ordre ASC, id ASC)
  const { data: allInCat } = await supabase
    .from('produits')
    .select('id, ordre')
    .eq('categorie_id', current.categorie_id)
    .is('deleted_at', null)
    .order('ordre', { ascending: true })
    .order('id', { ascending: true })

  if (!allInCat || allInCat.length < 2) return

  const idx = allInCat.findIndex((p) => p.id === id)
  if (idx === -1) return

  const neighborIdx = direction === 'haut' ? idx - 1 : idx + 1
  if (neighborIdx < 0 || neighborIdx >= allInCat.length) return

  const item     = allInCat[idx]
  const neighbor = allInCat[neighborIdx]

  // Échange uniquement les 2 items concernés (2 requêtes au lieu de N)
  // Si les valeurs d'ordre sont identiques (doublons hérités), on les distingue
  // en assignant des valeurs positionnelles pour rétablir un ordre stable.
  const [newItemOrdre, newNeighborOrdre] =
    item.ordre !== neighbor.ordre
      ? [neighbor.ordre, item.ordre]
      : [neighborIdx + 1, idx + 1]

  await Promise.all([
    supabase.from('produits').update({ ordre: newItemOrdre }).eq('id', item.id).is('deleted_at', null),
    supabase.from('produits').update({ ordre: newNeighborOrdre }).eq('id', neighbor.id).is('deleted_at', null),
  ])

  revalidatePath('/gestion/produits')
  revalidatePath('/nos-produits')
}

export async function deleteProduit(id: string): Promise<void> {
  const supabase = createClient()

  await supabase
    .from('produits')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id)

  revalidatePath('/gestion/produits')
  revalidatePath('/nos-produits')
}

export async function toggleProduitPublished(
  id: string,
  published: boolean
): Promise<void> {
  const supabase = createClient()

  await supabase.from('produits').update({ published }).eq('id', id)

  revalidatePath('/gestion/produits')
  revalidatePath('/nos-produits')
  revalidatePath('/nos-produits/[slug]', 'page')
}

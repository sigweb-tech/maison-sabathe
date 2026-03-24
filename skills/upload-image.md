# skill — Upload image + conversion WebP

> Procédure standard pour tout upload d'image dans l'admin.
> À utiliser systématiquement — ne jamais stocker une image sans passer par ce pipeline.

---

## Pipeline obligatoire

1. Réception du fichier côté serveur (Server Action)
2. Validation du fichier (type, taille)
3. Conversion WebP via sharp (qualité 82%)
4. Génération du nom de fichier
5. Upload dans Supabase Storage
6. Retour de l'URL publique

---

## Implémentation

### Server Action

```typescript
// lib/upload-image.ts
import sharp from 'sharp'
import { createClient } from '@/lib/supabase-server'

type ImageType = 'produit' | 'categorie' | 'lot-perenne' | 'lot-saison' | 'lot-flash' | 'partenaire' | 'hero' | 'page'

export async function uploadImage(
  file: File,
  type: ImageType,
  slug: string
): Promise<{ url: string; error?: string }> {
  try {
    // 1. Validation
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    if (!allowedTypes.includes(file.type)) {
      return { url: '', error: 'Format non supporté. Utilisez JPG, PNG ou WebP.' }
    }
    const maxSize = 10 * 1024 * 1024 // 10 Mo
    if (file.size > maxSize) {
      return { url: '', error: 'Image trop lourde (maximum 10 Mo).' }
    }

    // 2. Conversion WebP
    const buffer = Buffer.from(await file.arrayBuffer())
    const webpBuffer = await sharp(buffer)
      .webp({ quality: 82 })
      .toBuffer()

    // 3. Nom de fichier
    const timestamp = Date.now()
    const filename = `${type}-${slug}-${timestamp}.webp`
    const path = `${type}s/${filename}`

    // 4. Upload Supabase Storage
    const supabase = createClient()
    const { error: uploadError } = await supabase.storage
      .from('images')
      .upload(path, webpBuffer, {
        contentType: 'image/webp',
        upsert: false,
      })

    if (uploadError) {
      console.error('[uploadImage] Supabase error:', uploadError)
      return { url: '', error: 'Erreur lors de l\'upload. Réessayez.' }
    }

    // 5. URL publique
    const { data } = supabase.storage.from('images').getPublicUrl(path)
    return { url: data.publicUrl }

  } catch (error) {
    console.error('[uploadImage] Error:', error)
    return { url: '', error: 'Erreur inattendue lors de l\'upload.' }
  }
}
```

### Suppression d'image

```typescript
export async function deleteImage(url: string): Promise<void> {
  try {
    const supabase = createClient()
    // Extraire le path depuis l'URL publique
    const path = url.split('/storage/v1/object/public/images/')[1]
    if (!path) return
    await supabase.storage.from('images').remove([path])
  } catch (error) {
    console.error('[deleteImage] Error:', error)
  }
}
```

### Dans un formulaire admin (Server Action)

```typescript
// app/(admin)/gestion/produits/actions.ts
'use server'
import { uploadImage } from '@/lib/upload-image'
import { prisma } from '@/lib/prisma'

export async function createProduit(formData: FormData) {
  const nom = formData.get('nom') as string
  const slug = nom.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
  
  let imageUrl = ''
  const imageFile = formData.get('image') as File | null
  
  if (imageFile && imageFile.size > 0) {
    const { url, error } = await uploadImage(imageFile, 'produit', slug)
    if (error) throw new Error(error)
    imageUrl = url
  }

  await prisma.produit.create({
    data: {
      nom,
      slug,
      images: imageUrl ? [imageUrl] : [],
      // ... autres champs
    }
  })
}
```

---

## Structure Supabase Storage

```
bucket: images (public)
├── produits/
├── categories/
├── lot-perennes/
├── lot-saisons/
├── lot-flashs/
├── partenaires/
├── heros/
└── pages/
```

---

## Affichage avec next/image

```tsx
// Toujours utiliser next/image, jamais <img>
import Image from 'next/image'

// Image avec dimensions connues
<Image
  src={produit.images[0]}
  alt={produit.nom}
  width={400}
  height={300}
  className="object-cover"
/>

// Image hero (LCP — priority obligatoire)
<Image
  src={heroImage}
  alt="Maison Sabathé"
  fill
  sizes="100vw"
  className="object-cover"
  priority // OBLIGATOIRE sur les heroes
/>

// Vignette dans une liste
<Image
  src={produit.images[0]}
  alt={produit.nom}
  fill
  sizes="(max-width: 768px) 50vw, 25vw"
  className="object-cover"
/>
```

---

## Points d'attention

- Ne jamais stocker l'image originale — toujours passer par le pipeline
- En cas d'échec de l'upload, ne pas créer/modifier l'entité en base
- Lors de la suppression d'un produit (soft delete), ne pas supprimer les images en Supabase (on garde l'historique)
- Lors d'un remplacement d'image, supprimer l'ancienne de Supabase Storage pour libérer de l'espace
- Surveiller l'espace Supabase Storage mensuellement (limite 1 Go plan gratuit)

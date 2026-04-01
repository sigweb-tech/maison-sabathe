# skill — Pattern CRUD admin

> Pattern standard pour toute nouvelle entité administrable.
> Suivre ce pattern garantit la cohérence de l'admin et économise des tokens.

---

## Structure type pour une entité (exemple : Partenaire)

```
app/(admin)/gestion/partenaires/
  page.tsx          → Liste des partenaires
  nouveau/
    page.tsx        → Formulaire de création
  [id]/
    page.tsx        → Formulaire d'édition
  actions.ts        → Server Actions (create, update, delete, reorder)
```

---

## Server Actions

```typescript
// app/(admin)/gestion/partenaires/actions.ts
'use server'
import { supabase } from '@/lib/supabase'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { uploadImage, deleteImage } from '@/lib/upload-image'

// Schéma de validation Zod
const PartenaireSchema = z.object({
  nom: z.string().min(1, 'Le nom est requis').max(100),
  description: z.string().max(500).optional(),
  lien: z.string().url('URL invalide').optional().or(z.literal('')),
  ordre: z.coerce.number().int().min(0).default(0),
})

// CREATE
export async function createPartenaire(formData: FormData) {
  const parsed = PartenaireSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors }
  }

  let imageUrl = ''
  const imageFile = formData.get('image') as File | null
  if (imageFile && imageFile.size > 0) {
    const slug = parsed.data.nom.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    const { url, error } = await uploadImage(imageFile, 'partenaire', slug)
    if (error) return { error: { image: [error] } }
    imageUrl = url
  }

  await prisma.partenaire.create({
    data: {
      ...parsed.data,
      image: imageUrl || null,
    }
  })

  revalidatePath('/gestion/partenaires')
  revalidatePath('/partenaires')
  redirect('/gestion/partenaires')
}

// UPDATE
export async function updatePartenaire(id: string, formData: FormData) {
  const existing = await prisma.partenaire.findUnique({ where: { id } })
  if (!existing) return { error: { general: ['Partenaire introuvable'] } }

  const parsed = PartenaireSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors }
  }

  let imageUrl = existing.image ?? ''
  const imageFile = formData.get('image') as File | null
  if (imageFile && imageFile.size > 0) {
    // Supprimer l'ancienne image pour libérer l'espace
    if (existing.image) await deleteImage(existing.image)
    const slug = parsed.data.nom.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    const { url, error } = await uploadImage(imageFile, 'partenaire', slug)
    if (error) return { error: { image: [error] } }
    imageUrl = url
  }

  await prisma.partenaire.update({
    where: { id },
    data: { ...parsed.data, image: imageUrl || null }
  })

  revalidatePath('/gestion/partenaires')
  revalidatePath('/partenaires')
  redirect('/gestion/partenaires')
}

// SOFT DELETE
export async function deletePartenaire(id: string) {
  await prisma.partenaire.update({
    where: { id },
    data: { deleted_at: new Date() }
  })
  revalidatePath('/gestion/partenaires')
  revalidatePath('/partenaires')
}

// TOGGLE PUBLISHED
export async function togglePublished(id: string, published: boolean) {
  await prisma.partenaire.update({
    where: { id },
    data: { published }
  })
  revalidatePath('/gestion/partenaires')
  revalidatePath('/partenaires')
}

// REORDER (drag & drop)
export async function reorderPartenaires(orderedIds: string[]) {
  await Promise.all(
    orderedIds.map((id, index) =>
      prisma.partenaire.update({ where: { id }, data: { ordre: index } })
    )
  )
  revalidatePath('/gestion/partenaires')
  revalidatePath('/partenaires')
}
```

---

## Page liste admin

```tsx
// app/(admin)/gestion/partenaires/page.tsx
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export default async function PartenairesAdminPage() {
  const partenaires = await prisma.partenaire.findMany({
    where: { deleted_at: null },
    orderBy: { ordre: 'asc' },
  })

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">Partenaires</h1>
        <Button asChild>
          <Link href="/gestion/partenaires/nouveau">+ Ajouter</Link>
        </Button>
      </div>

      <div className="space-y-2">
        {partenaires.map((p) => (
          <div key={p.id} className="flex items-center justify-between p-4 bg-white rounded-lg border">
            <div className="flex items-center gap-4">
              {p.image && <img src={p.image} alt={p.nom} className="w-12 h-12 object-cover rounded" />}
              <div>
                <p className="font-medium">{p.nom}</p>
                {p.description && <p className="text-sm text-gray-500">{p.description}</p>}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={p.published ? 'default' : 'secondary'}>
                {p.published ? 'Publié' : 'Masqué'}
              </Badge>
              <Button variant="outline" size="sm" asChild>
                <Link href={`/gestion/partenaires/${p.id}`}>Modifier</Link>
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
```

---

## Points d'attention

### revalidatePath — toujours les deux chemins
- Le chemin admin : `revalidatePath('/gestion/partenaires')`
- Le chemin public : `revalidatePath('/partenaires')`
- Sans ça, le cache Next.js n'est pas invalidé et le site public n'est pas mis à jour

### Soft delete — jamais de delete définitif en production
```typescript
// ✅ Correct
await prisma.partenaire.update({ where: { id }, data: { deleted_at: new Date() } })

// ❌ Interdit en production
await prisma.partenaire.delete({ where: { id } })
```

### Filtre deleted_at — toujours dans les requêtes
```typescript
// ✅ Correct — exclut les soft-deleted
prisma.partenaire.findMany({ where: { deleted_at: null } })

// ❌ Incorrect — inclut les supprimés
prisma.partenaire.findMany()
```

### Validation — côté serveur obligatoire
Zod valide côté serveur dans la Server Action, même si la validation HTML5 est présente côté client.

### Images — supprimer l'ancienne lors d'un remplacement
Pour économiser l'espace Supabase Storage, toujours supprimer l'ancienne image quand une nouvelle est uploadée.

# skill — Gestion du stock et de la disponibilité

> Logique complète de l'interrupteur en stock / rupture.
> S'applique aux produits, lots pérennes, lots de saison et lots flash.

---

## Règles métier

- Interrupteur binaire : `enStock: true` (en stock) / `enStock: false` (rupture)
- En rupture : entité **visible** sur le site mais **non commandable**
- Bouton "Ajouter au panier" désactivé visuellement et fonctionnellement
- Badge "Rupture de stock" affiché sur la fiche ET sur la vignette dans les listes
- Si un produit passe en rupture alors qu'il est dans le panier → retiré automatiquement à la validation du panier avec message explicite

---

## Composant badge stock

```tsx
// components/features/StockBadge.tsx
interface StockBadgeProps {
  enStock: boolean
  className?: string
}

export function StockBadge({ enStock, className }: StockBadgeProps) {
  if (enStock) return null  // Pas de badge si en stock

  return (
    <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-red-100 text-red-700 ${className}`}>
      Rupture de stock
    </span>
  )
}
```

---

## Bouton "Ajouter au panier" avec gestion stock

```tsx
// components/features/AddToCartButton.tsx
'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { addToPanier } from '@/lib/panier'

interface AddToCartButtonProps {
  enStock: boolean
  produit: {
    id: string
    type: 'produit' | 'lot-perenne' | 'lot-saison' | 'lot-flash'
    nom: string
    slug: string
    prixMin: number | null
    prixMax: number | null
    image: string | null
  }
  quantite: number
  options: Record<string, string>
  dureeCoookie?: number
}

export function AddToCartButton({
  enStock,
  produit,
  quantite,
  options,
  dureeCoookie = 7,
}: AddToCartButtonProps) {
  const [added, setAdded] = useState(false)

  if (!enStock) {
    return (
      <Button disabled className="w-full opacity-60 cursor-not-allowed">
        Rupture de stock
      </Button>
    )
  }

  const handleAdd = () => {
    addToPanier({
      ...produit,
      quantite,
      options,
      prix: null,
    }, dureeCoookie)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <Button onClick={handleAdd} className="w-full">
      {added ? '✓ Ajouté au panier' : 'Ajouter au panier'}
    </Button>
  )
}
```

---

## Vignette produit avec badge stock

```tsx
// components/features/ProduitCard.tsx
import Image from 'next/image'
import Link from 'next/link'
import { StockBadge } from './StockBadge'

interface ProduitCardProps {
  nom: string
  slug: string
  image: string | null
  prixMin: number | null
  prixMax: number | null
  enStock: boolean
  type: 'produit' | 'lot-perenne' | 'lot-saison'
}

export function ProduitCard({ nom, slug, image, prixMin, prixMax, enStock, type }: ProduitCardProps) {
  const href = type === 'produit' ? `/produit/${slug}` :
               type === 'lot-perenne' ? `/lot-perenne/${slug}` :
               `/lot-saison/${slug}`

  return (
    <Link href={href} className="group block">
      <div className="relative aspect-square overflow-hidden rounded-lg bg-gray-100">
        {image ? (
          <Image
            src={image}
            alt={nom}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            Pas d'image
          </div>
        )}
        {/* Badge rupture sur la vignette */}
        {!enStock && (
          <div className="absolute top-2 left-2">
            <StockBadge enStock={false} />
          </div>
        )}
      </div>
      <div className="mt-2">
        <p className="font-medium text-sm line-clamp-2">{nom}</p>
        {(prixMin || prixMax) && (
          <p className="text-sm text-gray-600">
            {prixMin && prixMax && prixMin !== prixMax
              ? `${prixMin}€ - ${prixMax}€`
              : `${prixMin ?? prixMax}€`
            }
          </p>
        )}
        <StockBadge enStock={enStock} className="mt-1" />
      </div>
    </Link>
  )
}
```

---

## Validation du stock au moment de valider le panier

```typescript
// app/api/panier/validate-stock/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  const { items } = await request.json()

  const removed: string[] = []
  const valid = []

  for (const item of items) {
    let enStock = false

    // Vérifier le stock selon le type
    if (item.type === 'produit') {
      const produit = await prisma.produit.findUnique({
        where: { id: item.id, deleted_at: null },
        select: { enStock: true, nom: true }
      })
      enStock = produit?.enStock ?? false
      if (!enStock) removed.push(produit?.nom ?? item.nom)
    } else if (item.type === 'lot-perenne') {
      const lot = await prisma.lotPerenne.findUnique({
        where: { id: item.id, deleted_at: null },
        select: { enStock: true, nom: true }
      })
      enStock = lot?.enStock ?? false
      if (!enStock) removed.push(lot?.nom ?? item.nom)
    } else if (item.type === 'lot-saison') {
      const lot = await prisma.lotSaison.findUnique({
        where: { id: item.id, deleted_at: null },
        select: { enStock: true, nom: true }
      })
      enStock = lot?.enStock ?? false
      if (!enStock) removed.push(lot?.nom ?? item.nom)
    } else if (item.type === 'lot-flash') {
      const lot = await prisma.lotFlash.findFirst({
        where: {
          id: item.id,
          deleted_at: null,
          enStock: true,
          datePublication: { lte: new Date() },
          dateExpiration: { gte: new Date() },
        },
        select: { enStock: true, nom: true }
      })
      enStock = !!lot
      if (!enStock) removed.push(item.nom)
    }

    if (enStock) valid.push(item)
  }

  return NextResponse.json({ valid, removed })
}
```

---

## Interrupteur dans l'admin

```tsx
// Dans le formulaire d'édition d'un produit/lot
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'

<div className="flex items-center gap-3">
  <Switch
    id="enStock"
    name="enStock"
    defaultChecked={produit.enStock}
  />
  <Label htmlFor="enStock">
    {produit.enStock ? 'En stock' : 'Rupture de stock'}
  </Label>
</div>
```

### Bouton rapide depuis la liste admin

```tsx
// Permet de changer le stock en 1 clic depuis la liste
import { toggleStock } from './actions'

<form action={toggleStock.bind(null, produit.id, !produit.enStock)}>
  <button
    type="submit"
    className={`px-2 py-1 rounded text-xs font-medium ${
      produit.enStock
        ? 'bg-green-100 text-green-700 hover:bg-red-100 hover:text-red-700'
        : 'bg-red-100 text-red-700 hover:bg-green-100 hover:text-green-700'
    }`}
  >
    {produit.enStock ? 'En stock' : 'Rupture'}
  </button>
</form>
```

---

## Points d'attention

- Le bouton "Ajouter au panier" doit être désactivé **fonctionnellement** (pas seulement visuellement) — ne pas juste griser, s'assurer que la Server Action vérifie aussi le stock côté serveur
- La vérification du stock au moment du submit du formulaire de commande est une sécurité supplémentaire — ne pas se fier uniquement à la vérification côté panier
- Un lot flash en rupture avant son expiration est géré par l'interrupteur `enStock` + l'interrupteur `published` dans l'admin

# skill — Parcours commande click & collect

> Logique complète du parcours commande.
> Référence : BRIEF.md sections 5 (règles métier) et 6 (emails).

---

## Vue d'ensemble du parcours

```
Fiche produit → Ajout panier (cookie)
     ↓
Page panier (/panier/)
     ↓
Formulaire commande (/commander/) → Validation Zod + création en base
     ↓
Page confirmation (/confirmation/?numero=SAB-YYYY-XXXX)
     ↓ (en parallèle, non bloquant)
Email confirmation client + Email notification boucherie
```

---

## Gestion du panier (cookie)

```typescript
// lib/panier.ts
'use client'
import Cookies from 'js-cookie'

export interface PanierItem {
  id: string           // ID du produit/lot
  type: 'produit' | 'lot-perenne' | 'lot-saison' | 'lot-flash'
  nom: string
  slug: string
  prix: number | null  // null si fourchette de prix
  prixMin: number | null
  prixMax: number | null
  quantite: number
  options: Record<string, string>  // options choisies
  image: string | null
}

const COOKIE_KEY = 'sabathe_panier'

// Récupérer la durée depuis les paramètres (défaut 7 jours)
export function getPanier(): PanierItem[] {
  const cookie = Cookies.get(COOKIE_KEY)
  if (!cookie) return []
  try {
    return JSON.parse(cookie)
  } catch {
    return []
  }
}

export function savePanier(items: PanierItem[], dureeJours = 7): void {
  Cookies.set(COOKIE_KEY, JSON.stringify(items), { expires: dureeJours })
}

export function addToPanier(item: PanierItem, dureeJours = 7): void {
  const panier = getPanier()
  const existingIndex = panier.findIndex(
    i => i.id === item.id && JSON.stringify(i.options) === JSON.stringify(item.options)
  )
  if (existingIndex >= 0) {
    panier[existingIndex].quantite += item.quantite
  } else {
    panier.push(item)
  }
  savePanier(panier, dureeJours)
}

export function removeFromPanier(id: string, options: Record<string, string>): void {
  const panier = getPanier().filter(
    i => !(i.id === id && JSON.stringify(i.options) === JSON.stringify(options))
  )
  savePanier(panier)
}

export function clearPanier(): void {
  Cookies.remove(COOKIE_KEY)
}

// Vérifier et retirer les produits en rupture
export async function validatePanierStock(items: PanierItem[]): Promise<{
  valid: PanierItem[]
  removed: string[]  // noms des produits retirés
}> {
  // Appel API pour vérifier le stock de chaque item
  const response = await fetch('/api/panier/validate-stock', {
    method: 'POST',
    body: JSON.stringify({ items }),
    headers: { 'Content-Type': 'application/json' },
  })
  return response.json()
}
```

---

## Génération du numéro de commande

```typescript
// lib/numero-commande.ts
import { prisma } from '@/lib/prisma'

export async function generateNumeroCommande(): Promise<string> {
  const year = new Date().getFullYear()
  
  // Compter les commandes de l'année en cours
  const count = await prisma.commande.count({
    where: {
      created_at: {
        gte: new Date(`${year}-01-01`),
        lt: new Date(`${year + 1}-01-01`),
      }
    }
  })
  
  const numero = String(count + 1).padStart(4, '0')
  return `SAB-${year}-${numero}`
}
```

---

## Logique des créneaux de retrait

```typescript
// lib/creneaux-retrait.ts
import { prisma } from '@/lib/prisma'

export interface CreneauRetrait {
  date: string    // YYYY-MM-DD
  heure: string   // HH:MM
  label: string   // "Lundi 15 janvier à 15h00"
}

export async function getCreneauxDisponibles(): Promise<CreneauRetrait[]> {
  // Récupérer les paramètres
  const params = await prisma.parametre.findMany({
    where: {
      cle: {
        in: ['retrait_heure_limite', 'retrait_delai_matin', 'retrait_delai_apres_midi']
      }
    }
  })

  const heureLimite = parseInt(params.find(p => p.cle === 'retrait_heure_limite')?.valeur ?? '12')
  const delaiMatin = params.find(p => p.cle === 'retrait_delai_matin')?.valeur ?? '15:00'
  const delaiApresMidi = params.find(p => p.cle === 'retrait_delai_apres_midi')?.valeur ?? '08:30'

  const now = new Date()
  const heureActuelle = now.getHours()

  // Récupérer les créneaux bloqués
  const creneauxBloques = await prisma.parametre.findUnique({
    where: { cle: 'creneaux_bloques' }
  })
  const bloques: string[] = creneauxBloques ? JSON.parse(creneauxBloques.valeur) : []

  const creneaux: CreneauRetrait[] = []
  
  // Générer les créneaux sur les 14 prochains jours
  for (let i = 0; i < 14; i++) {
    const date = new Date(now)
    date.setDate(date.getDate() + i)
    const dateStr = date.toISOString().split('T')[0]
    
    if (bloques.includes(dateStr)) continue

    if (i === 0) {
      // Aujourd'hui
      if (heureActuelle < heureLimite) {
        // Commande avant midi → retrait possible à partir de l'après-midi
        creneaux.push({
          date: dateStr,
          heure: delaiMatin,
          label: formatLabel(date, delaiMatin),
        })
      }
      // Commande après midi → pas de retrait aujourd'hui
    } else {
      // Jours suivants — ajouter créneaux matin et après-midi
      creneaux.push(
        { date: dateStr, heure: delaiApresMidi, label: formatLabel(date, delaiApresMidi) },
        { date: dateStr, heure: '12:00', label: formatLabel(date, '12:00') },
        { date: dateStr, heure: '15:00', label: formatLabel(date, '15:00') },
        { date: dateStr, heure: '18:00', label: formatLabel(date, '18:00') },
      )
    }
  }

  return creneaux
}

function formatLabel(date: Date, heure: string): string {
  const jours = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']
  const mois = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin',
    'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
  return `${jours[date.getDay()]} ${date.getDate()} ${mois[date.getMonth()]} à ${heure}`
}
```

---

## Server Action — Soumission de commande

```typescript
// app/(public)/commander/actions.ts
'use server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { generateNumeroCommande } from '@/lib/numero-commande'
import { sendEmail } from '@/lib/send-email'
import { redirect } from 'next/navigation'
import CommandeConfirmationClient from '@/emails/commande-confirmation-client'
import CommandeNotificationBoucherie from '@/emails/commande-notification-boucherie'

const CommandeSchema = z.object({
  nom: z.string().min(1, 'Requis').max(50),
  prenom: z.string().min(1, 'Requis').max(50),
  ville: z.string().min(1, 'Requis').max(100),
  telephone: z.string().min(10, 'Numéro invalide').max(20),
  email: z.string().email('Email invalide'),
  commentaire: z.string().max(500).optional(),
  dateRetrait: z.string().min(1, 'Requis'),
  heureRetrait: z.string().min(1, 'Requis'),
  rgpd: z.literal('on', { errorMap: () => ({ message: 'Vous devez accepter la politique de confidentialité' }) }),
  honeypot: z.literal(''),  // anti-spam
  produits: z.string(),     // JSON stringifié du panier
})

export async function submitCommande(formData: FormData) {
  const parsed = CommandeSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors }
  }

  const produits = JSON.parse(parsed.data.produits)
  if (!produits || produits.length === 0) {
    return { error: { general: ['Le panier est vide'] } }
  }

  // Vérifier le stock de chaque produit
  // (logique à adapter selon les types produits/lots)

  // Calculer les totaux
  const sousTotal = produits.reduce((acc: number, p: any) => acc + (p.prixMin ?? 0) * p.quantite, 0)

  // Générer le numéro
  const numero = await generateNumeroCommande()

  // Créer la commande
  const commande = await prisma.commande.create({
    data: {
      numero,
      produits,
      sousTotal,
      total: sousTotal,
      nom: parsed.data.nom,
      prenom: parsed.data.prenom,
      ville: parsed.data.ville,
      telephone: parsed.data.telephone,
      email: parsed.data.email,
      commentaire: parsed.data.commentaire,
      dateRetrait: new Date(parsed.data.dateRetrait),
      heureRetrait: parsed.data.heureRetrait,
    }
  })

  // Récupérer email boucherie
  const emailBoucherieParam = await prisma.parametre.findUnique({
    where: { cle: 'commande_email_boucherie' }
  })
  const emailsBoucherie = emailBoucherieParam?.valeur.split(',').map(e => e.trim()) ?? []

  // Envoyer les emails (non bloquant)
  await Promise.allSettled([
    sendEmail({
      to: commande.email,
      subject: `Confirmation de votre commande ${numero} — Maison Sabathé`,
      template: <CommandeConfirmationClient commande={commande} />,
    }),
    emailsBoucherie.length > 0 && sendEmail({
      to: emailsBoucherie,
      subject: `Nouvelle commande ${numero} — ${commande.prenom} ${commande.nom} — Retrait ${parsed.data.dateRetrait} à ${parsed.data.heureRetrait}`,
      template: <CommandeNotificationBoucherie commande={commande} />,
    }),
  ])

  redirect(`/confirmation?numero=${numero}`)
}
```

---

## Points d'attention

- Le numéro de commande est généré côté serveur, jamais côté client
- Le champ `honeypot` doit être invisible côté client (CSS `display: none`) mais présent dans le formulaire
- `Promise.allSettled` pour les emails — un échec ne bloque pas l'autre
- Le snapshot des produits (`produits` JSON) est stocké tel quel en base — même si les produits changent ensuite, la commande garde l'état au moment de la commande
- La page `/confirmation` doit être `noindex` (voir BRIEF.md section 3)

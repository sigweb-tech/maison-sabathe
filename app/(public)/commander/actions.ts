'use server'

/**
 * Server Action — Soumission d'une commande click & collect
 *
 * Sécurité :
 * - Validation Zod stricte côté serveur
 * - Honeypot anti-spam
 * - Recharge tous les articles depuis Supabase (jamais confiance au client)
 * - Recalcul du prix côté serveur
 * - Génération du numéro SAB-YYYY-XXXX côté serveur
 */

import { z } from 'zod'
import { redirect } from 'next/navigation'
import { createElement } from 'react'
import { createClient } from '@/lib/supabase/server'
import { buildLigneSnapshot, calculerTotaux } from '@/lib/snapshot-commande'
import type { LigneCommandeSnapshot } from '@/lib/snapshot-commande'
import { sendEmail } from '@/lib/send-email'
import CommandeConfirmationClient from '@/emails/commande-confirmation-client'
import CommandeNotificationBoucherie from '@/emails/commande-notification-boucherie'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ActionResult {
  errors?: Partial<Record<string, string[]>>
  panierInvalide?: boolean
  articlesRetirés?: string[]
}

// ---------------------------------------------------------------------------
// Schéma de validation
// ---------------------------------------------------------------------------

const PanierItemSchema = z.object({
  id: z.string().uuid('ID invalide'),
  type: z.enum(['produit', 'lot-perenne', 'lot-saison', 'lot-flash']),
  options: z.record(z.string()),
  quantite: z.number().int().min(1).max(99),
})

const CommandeSchema = z.object({
  nom: z
    .string()
    .transform((v) => v.trim())
    .pipe(z.string().min(1, 'Le nom est requis').max(100)),
  prenom: z
    .string()
    .transform((v) => v.trim())
    .pipe(z.string().min(1, 'Le prénom est requis').max(100)),
  ville: z
    .string()
    .transform((v) => v.trim())
    .pipe(z.string().min(1, 'La ville est requise').max(100)),
  telephone: z
    .string()
    .transform((v) => v.trim().replace(/\s/g, ''))
    .pipe(z.string().min(8, 'Numéro de téléphone invalide').max(20)),
  email: z
    .string()
    .transform((v) => v.trim().toLowerCase())
    .pipe(z.string().email('Adresse email invalide')),
  commentaire: z
    .string()
    .transform((v) => v.trim())
    .pipe(z.string().max(1000).optional().or(z.literal(''))),
  date_retrait: z.string().min(1, 'La date de retrait est requise'),
  heure_retrait: z.string().min(1, "L'heure de retrait est requise"),
  rgpd: z.literal('on', {
    errorMap: () => ({
      message: 'Vous devez accepter la politique de confidentialité',
    }),
  }),
})

// ---------------------------------------------------------------------------
// Génération du numéro de commande (SAB-YYYY-XXXX)
// ---------------------------------------------------------------------------

async function genererNumeroCommande(
  supabase: ReturnType<typeof createClient>
): Promise<string> {
  const year = new Date().getFullYear()

  const { data } = await supabase
    .from('commandes')
    .select('numero')
    .like('numero', `SAB-${year}-%`)
    .order('numero', { ascending: false })
    .limit(1)

  const dernierNum =
    data?.[0]?.numero != null
      ? parseInt((data[0].numero as string).split('-')[2] ?? '0', 10)
      : 0

  const prochain = (dernierNum + 1).toString().padStart(4, '0')
  return `SAB-${year}-${prochain}`
}

// ---------------------------------------------------------------------------
// Revalidation stock + construction snapshot
// ---------------------------------------------------------------------------

interface ItemSoumis {
  id: string
  type: 'produit' | 'lot-perenne' | 'lot-saison' | 'lot-flash'
  options: Record<string, string>
  quantite: number
}

async function chargerEtValiderItems(
  items: ItemSoumis[],
  supabase: ReturnType<typeof createClient>
): Promise<{
  lignes: LigneCommandeSnapshot[]
  articlesRetirés: string[]
}> {
  const now = new Date().toISOString()
  const lignes: LigneCommandeSnapshot[] = []
  const articlesRetirés: string[] = []

  for (const item of items) {
    let nom: string | null = null
    let slug: string | null = null
    let image: string | null = null
    let prixMin: number | null = null
    let prixMax: number | null = null
    let valide = false

    try {
      if (item.type === 'produit') {
        const { data } = await supabase
          .from('produits')
          .select('id, nom, slug, image, prix_min, prix_max, en_stock, published, deleted_at')
          .eq('id', item.id)
          .eq('published', true)
          .is('deleted_at', null)
          .eq('en_stock', true)
          .single()
        if (data) {
          nom = data.nom as string
          slug = data.slug as string
          image = data.image as string | null
          prixMin = data.prix_min as number | null
          prixMax = data.prix_max as number | null
          valide = true
        }
      } else if (item.type === 'lot-perenne') {
        const { data } = await supabase
          .from('lots_perennes')
          .select('id, nom, slug, images, prix_min, prix_max, en_stock, published, deleted_at')
          .eq('id', item.id)
          .eq('published', true)
          .is('deleted_at', null)
          .eq('en_stock', true)
          .single()
        if (data) {
          nom = data.nom as string
          slug = data.slug as string
          const imgs = Array.isArray(data.images) ? data.images : []
          image = (imgs[0] as { url?: string } | undefined)?.url ?? null
          prixMin = data.prix_min as number | null
          prixMax = data.prix_max as number | null
          valide = true
        }
      } else if (item.type === 'lot-saison') {
        const { data } = await supabase
          .from('lots_saison')
          .select('id, nom, slug, images, prix_min, prix_max, en_stock, published, deleted_at')
          .eq('id', item.id)
          .eq('published', true)
          .is('deleted_at', null)
          .eq('en_stock', true)
          .single()
        if (data) {
          nom = data.nom as string
          slug = data.slug as string
          const imgs = Array.isArray(data.images) ? data.images : []
          image = (imgs[0] as { url?: string } | undefined)?.url ?? null
          prixMin = data.prix_min as number | null
          prixMax = data.prix_max as number | null
          valide = true
        }
      } else if (item.type === 'lot-flash') {
        const { data } = await supabase
          .from('lots_flash')
          .select('id, nom, slug, images, prix_min, prix_max, en_stock, published, deleted_at')
          .eq('id', item.id)
          .eq('published', true)
          .is('deleted_at', null)
          .eq('en_stock', true)
          .lte('date_publication', now)
          .gt('date_expiration', now)
          .single()
        if (data) {
          nom = data.nom as string
          slug = data.slug as string
          const imgs = Array.isArray(data.images) ? data.images : []
          image = (imgs[0] as { url?: string } | undefined)?.url ?? null
          prixMin = data.prix_min as number | null
          prixMax = data.prix_max as number | null
          valide = true
        }
      }
    } catch {
      valide = false
    }

    if (valide && nom && slug) {
      lignes.push(
        buildLigneSnapshot({
          id: item.id,
          type: item.type,
          nom,
          slug,
          image,
          prixMin,
          prixMax,
          options: item.options,
          quantite: item.quantite,
        })
      )
    } else {
      // Article introuvable, dépublié, en rupture ou expiré
      // On note un nom de substitution si possible
      articlesRetirés.push(nom ?? 'Un article')
    }
  }

  return { lignes, articlesRetirés }
}

// ---------------------------------------------------------------------------
// Server Action principale
// ---------------------------------------------------------------------------

export async function soumettreCommande(formData: FormData): Promise<ActionResult> {
  // --- Honeypot ---
  const honeypot = formData.get('_website')
  if (typeof honeypot === 'string' && honeypot.length > 0) {
    // Bot détecté — on redirige silencieusement sans créer de commande
    redirect('/confirmation?honeypot=1')
  }

  // --- Panier items (depuis le champ caché) ---
  const panierRaw = formData.get('panier_items')
  if (!panierRaw || typeof panierRaw !== 'string') {
    return { errors: { general: ['Le panier est vide. Veuillez ajouter des articles avant de commander.'] } }
  }

  let itemsSoumis: ItemSoumis[]
  try {
    const parsed = JSON.parse(panierRaw)
    const validation = z.array(PanierItemSchema).safeParse(parsed)
    if (!validation.success) {
      return { errors: { general: ['Données du panier invalides. Veuillez recharger la page.'] } }
    }
    itemsSoumis = validation.data
  } catch {
    return { errors: { general: ['Données du panier invalides. Veuillez recharger la page.'] } }
  }

  if (itemsSoumis.length === 0) {
    return { errors: { general: ['Le panier est vide. Veuillez ajouter des articles avant de commander.'] } }
  }

  // --- Validation Zod du formulaire ---
  const rawFields = {
    nom: formData.get('nom'),
    prenom: formData.get('prenom'),
    ville: formData.get('ville'),
    telephone: formData.get('telephone'),
    email: formData.get('email'),
    commentaire: formData.get('commentaire') ?? '',
    date_retrait: formData.get('date_retrait'),
    heure_retrait: formData.get('heure_retrait'),
    rgpd: formData.get('rgpd'),
  }

  const parsed = CommandeSchema.safeParse(rawFields)
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors as Partial<Record<string, string[]>> }
  }

  const fields = parsed.data

  // --- Revalidation stock + construction snapshot ---
  const supabase = createClient()
  const { lignes, articlesRetirés } = await chargerEtValiderItems(itemsSoumis, supabase)

  if (articlesRetirés.length > 0) {
    return {
      panierInvalide: true,
      articlesRetirés,
    }
  }

  if (lignes.length === 0) {
    return { errors: { general: ['Aucun article disponible dans votre panier.'] } }
  }

  // --- Recalcul des totaux côté serveur ---
  const { sousTotal, total } = calculerTotaux(lignes)

  // --- Génération du numéro de commande ---
  let numero: string
  try {
    numero = await genererNumeroCommande(supabase)
  } catch {
    return { errors: { general: ['Une erreur est survenue. Veuillez réessayer.'] } }
  }

  // --- Persistance en base ---
  const commentaireValue =
    fields.commentaire && fields.commentaire.length > 0 ? fields.commentaire : null

  const { error: insertError } = await supabase.from('commandes').insert({
    numero,
    statut: 'NOUVELLE',
    produits: lignes as unknown as object[],
    sous_total: sousTotal,
    total,
    nom: fields.nom,
    prenom: fields.prenom,
    ville: fields.ville,
    telephone: fields.telephone,
    email: fields.email,
    commentaire: commentaireValue,
    date_retrait: fields.date_retrait,
    heure_retrait: fields.heure_retrait,
  })

  if (insertError) {
    // Conflit sur le numéro (rare mais possible) → réessai avec +1
    if (insertError.code === '23505') {
      try {
        numero = await genererNumeroCommande(supabase)
        await supabase.from('commandes').insert({
          numero,
          statut: 'NOUVELLE',
          produits: lignes as unknown as object[],
          sous_total: sousTotal,
          total,
          nom: fields.nom,
          prenom: fields.prenom,
          ville: fields.ville,
          telephone: fields.telephone,
          email: fields.email,
          commentaire: commentaireValue,
          date_retrait: fields.date_retrait,
          heure_retrait: fields.heure_retrait,
        })
      } catch {
        return { errors: { general: ['Une erreur est survenue lors de la création de la commande. Veuillez réessayer.'] } }
      }
    } else {
      console.error('[soumettreCommande] Erreur Supabase:', insertError)
      return { errors: { general: ['Une erreur est survenue lors de la création de la commande. Veuillez réessayer.'] } }
    }
  }

  // --- Envoi des emails (non bloquant) ---
  await envoyerEmailsCommande({
    supabase,
    numero,
    fields,
    lignes,
    sousTotal,
    total,
  })

  // --- Redirection vers /confirmation ---
  redirect(`/confirmation?numero=${encodeURIComponent(numero)}`)
}

// ---------------------------------------------------------------------------
// Envoi des emails — non bloquant
// ---------------------------------------------------------------------------

async function envoyerEmailsCommande({
  supabase,
  numero,
  fields,
  lignes,
  sousTotal,
  total,
}: {
  supabase: ReturnType<typeof createClient>
  numero: string
  fields: {
    nom: string
    prenom: string
    ville: string
    telephone: string
    email: string
    commentaire?: string | undefined
    date_retrait: string
    heure_retrait: string
  }
  lignes: LigneCommandeSnapshot[]
  sousTotal: number
  total: number
}) {
  try {
    // Lire l'email boucherie depuis les paramètres
    const { data: emailBoucherieData } = await supabase
      .from('parametres')
      .select('valeur')
      .eq('cle', 'commande_email_boucherie')
      .maybeSingle()

    const emailsBoucherie: string[] = emailBoucherieData?.valeur
      ? (emailBoucherieData.valeur as string).split(',').map((e: string) => e.trim()).filter(Boolean)
      : []

    // Formater la date de retrait en français
    const [year, month, day] = fields.date_retrait.split('-').map(Number)
    const dateRetraitDate = new Date(year ?? 0, (month ?? 1) - 1, day ?? 1)
    const dateRetraitLabel = dateRetraitDate.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })

    // Date et heure de la commande
    const maintenant = new Date()
    const dateCommandeLabel = maintenant.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }) + ' à ' + maintenant.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })

    const commentaire =
      fields.commentaire && fields.commentaire.length > 0 ? fields.commentaire : null

    // Props communes
    const sharedProps = {
      numero,
      prenom: fields.prenom,
      nom: fields.nom,
      email: fields.email,
      telephone: fields.telephone,
      ville: fields.ville,
      commentaire,
      dateRetrait: dateRetraitLabel,
      heureRetrait: fields.heure_retrait,
      lignes,
      sousTotal,
      total,
    }

    const emailsAEnvoyer: Promise<void>[] = [
      // Email client
      sendEmail({
        to: fields.email,
        subject: `Confirmation de votre commande ${numero} — Maison Sabathé`,
        template: createElement(CommandeConfirmationClient, sharedProps),
      }),
    ]

    // Email boucherie (uniquement si une adresse est configurée)
    if (emailsBoucherie.length > 0) {
      emailsAEnvoyer.push(
        sendEmail({
          to: emailsBoucherie,
          subject: `Nouvelle commande ${numero} — ${fields.prenom} ${fields.nom}`,
          template: createElement(CommandeNotificationBoucherie, {
            ...sharedProps,
            dateCommande: dateCommandeLabel,
          }),
        })
      )
    }

    await Promise.allSettled(emailsAEnvoyer)
  } catch (error) {
    // Ne jamais laisser l'erreur remonter — la commande est déjà créée
    console.error('[soumettreCommande] Erreur lors de l\'envoi des emails:', error)
  }
}

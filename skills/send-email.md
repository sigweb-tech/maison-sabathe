# skill — Envoi d'emails transactionnels

> Procédure standard pour tous les emails du projet.
> 4 templates prévus — voir BRIEF.md section 6 pour le contenu détaillé.

---

## Règle fondamentale

**L'envoi d'email ne bloque jamais la soumission d'un formulaire.**
Si Resend échoue → l'erreur est loggée côté serveur, le formulaire est validé, l'utilisateur voit sa confirmation.

---

## Les 4 emails du projet

| Identifiant | Déclencheur | Destinataire |
|---|---|---|
| `commande-confirmation-client` | Soumission commande C&C | Client |
| `commande-notification-boucherie` | Soumission commande C&C | Boucherie |
| `contact-confirmation-client` | Soumission formulaire contact | Client |
| `contact-notification-boucherie` | Soumission formulaire contact | Boucherie |

---

## Structure des templates

```
/emails
  commande-confirmation-client.tsx
  commande-notification-boucherie.tsx
  contact-confirmation-client.tsx
  contact-notification-boucherie.tsx
```

---

## Implémentation

### Client Resend

```typescript
// lib/resend.ts
import { Resend } from 'resend'

export const resend = new Resend(process.env.RESEND_API_KEY)
```

### Fonction d'envoi générique

```typescript
// lib/send-email.ts
import { resend } from '@/lib/resend'
import { supabase } from '@/lib/supabase'
import type { ReactElement } from 'react'

interface SendEmailOptions {
  to: string | string[]
  subject: string
  template: ReactElement
}

export async function sendEmail({ to, subject, template }: SendEmailOptions): Promise<void> {
  // Récupérer l'expéditeur depuis les paramètres
  const { data: expediteurParam } = await supabase
    .from('parametre')
    .select('valeur')
    .eq('cle', 'email_expediteur')
    .single()

  const from = expediteurParam?.valeur ?? 'Maison Sabathé <noreply@maisonsabathe.fr>'

  try {
    await resend.emails.send({
      from,
      to: Array.isArray(to) ? to : [to],
      subject,
      react: template,
    })
  } catch (error) {
    // Ne jamais laisser l'erreur remonter — logguer uniquement
    console.error('[sendEmail] Resend error:', { to, subject, error })
  }
}
```

### Template exemple — Confirmation commande client

```tsx
// emails/commande-confirmation-client.tsx
import {
  Body, Container, Head, Heading, Html,
  Preview, Section, Text, Hr
} from '@react-email/components'

interface CommandeConfirmationProps {
  numero: string
  prenom: string
  nom: string
  produits: { nom: string; quantite: number; prix: string }[]
  total: string
  dateRetrait: string
  heureRetrait: string
  adresse: string
  horaires: string
}

export default function CommandeConfirmationClient({
  numero,
  prenom,
  nom,
  produits,
  total,
  dateRetrait,
  heureRetrait,
  adresse,
  horaires,
}: CommandeConfirmationProps) {
  return (
    <Html lang="fr">
      <Head />
      <Preview>Confirmation de votre commande {numero} — Maison Sabathé</Preview>
      <Body style={{ fontFamily: 'Arial, sans-serif', color: '#333' }}>
        <Container style={{ maxWidth: '600px', margin: '0 auto', padding: '20px' }}>
          <Heading>Votre commande est confirmée ✓</Heading>
          <Text>Bonjour {prenom} {nom},</Text>
          <Text>
            Nous avons bien reçu votre commande <strong>{numero}</strong>.
            Vous pouvez venir la récupérer à la boucherie.
          </Text>

          <Hr />
          <Heading as="h2">Récapitulatif</Heading>
          {produits.map((p, i) => (
            <Text key={i}>• {p.nom} × {p.quantite} — {p.prix}</Text>
          ))}
          <Text><strong>Total estimé : {total}</strong></Text>

          <Hr />
          <Heading as="h2">Retrait</Heading>
          <Text>📅 {dateRetrait} à {heureRetrait}</Text>
          <Text>📍 {adresse}</Text>
          <Text>🕐 {horaires}</Text>

          <Hr />
          <Section style={{ backgroundColor: '#fff8e1', padding: '12px', borderRadius: '4px' }}>
            <Text style={{ margin: 0, fontSize: '13px' }}>
              <strong>Information importante :</strong> le prix définitif vous sera communiqué
              lors du retrait en magasin. Les prix indiqués sont des estimations non contractuelles.
            </Text>
          </Section>

          <Hr />
          <Text style={{ fontSize: '13px', color: '#666' }}>
            Maison Sabathé — {adresse}
          </Text>
        </Container>
      </Body>
    </Html>
  )
}
```

### Utilisation dans une Server Action

```typescript
// Dans la Server Action de soumission de commande
import { sendEmail } from '@/lib/send-email'
import CommandeConfirmationClient from '@/emails/commande-confirmation-client'
import CommandeNotificationBoucherie from '@/emails/commande-notification-boucherie'
import { prisma } from '@/lib/prisma'

export async function submitCommande(formData: FormData) {
  // 1. Valider les données (Zod)
  // 2. Créer la commande en base
  const commande = await prisma.commande.create({ data: { ... } })

  // 3. Récupérer l'email boucherie depuis les paramètres
  const { data: emailBoucherieParam } = await supabase
    .from('parametre')
    .select('valeur')
    .eq('cle', 'commande_email_boucherie')
    .single()

  const emailsBoucherie = emailBoucherieParam?.valeur.split(',') ?? []

  // 4. Envoyer les emails — non bloquant
  await Promise.allSettled([
    sendEmail({
      to: commande.email,
      subject: `Confirmation de votre commande ${commande.numero} — Maison Sabathé`,
      template: <CommandeConfirmationClient ... />,
    }),
    sendEmail({
      to: emailsBoucherie,
      subject: `Nouvelle commande ${commande.numero} — ${commande.prenom} ${commande.nom}`,
      template: <CommandeNotificationBoucherie ... />,
    }),
  ])

  // 5. Rediriger vers la page de confirmation
  redirect(`/confirmation?numero=${commande.numero}`)
}
```

---

## Points d'attention

- `Promise.allSettled` et non `Promise.all` — un email qui échoue ne doit pas bloquer l'autre
- Toujours récupérer l'expéditeur depuis la table `Parametre` (jamais hardcodé)
- Toujours récupérer les destinataires boucherie depuis la table `Parametre`
- Les adresses `commande_email_boucherie` peuvent être multiples (séparées par virgule en base)
- Tester les emails en staging avant la mise en production (Resend a un mode test)
- Vérifier le domaine dans Resend avant de passer en production

# STACK.md — Maison Sabathé

> Stack technique ajustée pour ce projet.
> Basée sur le template de référence — modifications spécifiques au projet documentées.

---

## Stack

| Rôle | Outil | Notes |
|---|---|---|
| Framework | Next.js 14+ App Router | TypeScript strict |
| Style | Tailwind CSS + shadcn/ui | Mobile first |
| Base de données | Supabase (PostgreSQL) | RLS activé |
| Authentification | Supabase Auth | Admin uniquement |
| Emails | Resend + React Email | 4 templates |
| Stockage médias | Supabase Storage | WebP via sharp |
| Déploiement | Vercel | Preview deployments |
| Repo | GitHub | Protection branche main |

**Stripe non utilisé** — paiement en magasin uniquement.
**Cloudinary non utilisé** — Supabase Storage + sharp suffisants.
**Clerk non utilisé** — Supabase Auth suffisant.
**NextAuth v5 non utilisé** — Supabase Auth intégré nativement.
**Prisma non utilisé** — Supabase client JS suffisant pour ce projet.

---

## 1. Next.js 14+ App Router

```bash
npx create-next-app@latest maison-sabathe --typescript --tailwind --app
```

- App Router uniquement
- Server Components par défaut
- API Routes dans `/app/api/` uniquement si Server Actions insuffisants
- Variables serveur dans `.env.local`, jamais exposées sans `NEXT_PUBLIC_`

---

## 2. Tailwind CSS + shadcn/ui

```bash
npx shadcn-ui@latest init
npx shadcn-ui@latest add button input form dialog table badge switch
```

- Tailwind pour tous les styles
- shadcn/ui pour les composants UI (modifiables dans `/components/ui/`)
- Responsive mobile first : `sm:` `md:` `lg:`

---

## 3. Supabase

```bash
npm install @supabase/supabase-js @supabase/ssr
npm install supabase --save-dev
```

**⚠️ PRISMA EST INTERDIT — toutes les interactions BDD passent uniquement par le client Supabase JS**

- Migrations via la CLI Supabase (`supabase migration new`)
- Types TypeScript générés via `supabase gen types typescript --local > types/supabase.ts`
- Soft deletes (`deleted_at`) sur toutes les entités importantes
- RLS activé et testé sur toutes les tables
- Policies RLS par opération (SELECT, INSERT, UPDATE, DELETE)
- `created_at` + `updated_at` sur toutes les tables
- UUIDs via `gen_random_uuid()` pour les IDs exposés publiquement
- Jamais de modification manuelle en production

```typescript
// lib/supabase.ts — client côté serveur (service role)
import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/supabase'

export const supabase = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

// lib/supabase-browser.ts — client côté navigateur (anon key)
import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '@/types/supabase'

export const createSupabaseBrowserClient = () =>
  createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
```

---

## 4. Supabase Auth

**⚠️ NextAuth v5 est INTERDIT — l'authentification passe uniquement par Supabase Auth**

- Auth admin uniquement (pas de compte client)
- Email + mot de passe via Supabase Auth
- Sessions gérées nativement par le client Supabase SSR
- Middleware de protection sur toutes les routes `/gestion/*`
- Rate limiting : 5 échecs → blocage via Supabase Auth settings
- Déconnexion auto après inactivité configurable

```typescript
// middleware.ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  const response = NextResponse.next()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { /* cookie handlers */ } }
  )
  const { data: { session } } = await supabase.auth.getSession()

  if (request.nextUrl.pathname.startsWith('/gestion') && !session) {
    return NextResponse.redirect(new URL('/login', request.url))
  }
  return response
}

export const config = {
  matcher: ['/gestion/:path*']
}
```

---

## 5. Resend + React Email

```bash
npm install resend @react-email/components
```

### 4 templates à créer

```
/emails
  commande-confirmation-client.tsx    → Email client après commande C&C
  commande-notification-boucherie.tsx → Email boucherie après commande C&C
  contact-confirmation-client.tsx     → Email client après formulaire contact
  contact-notification-boucherie.tsx  → Email boucherie après formulaire contact
```

### Règles
- Expéditeur : paramètre `email_expediteur` en base (ex: `commandes@maisonsabathe.fr`)
- Domaine d'envoi vérifié dans Resend
- Envoi non bloquant — erreur loggée, formulaire validé quand même
- Objet d'email avec nom du client pour les notifications boucherie

---

## 6. Supabase Storage + sharp (images)

```bash
npm install sharp
```

### Pipeline upload obligatoire
1. Réception du fichier image côté serveur
2. Conversion WebP via sharp (qualité 82%)
3. Nommage : `[type]-[slug]-[timestamp].webp`
4. Upload dans Supabase Storage
5. Stockage de l'URL dans la base de données

```typescript
// Toujours passer par ce pipeline — voir /skills/upload-image.md
import sharp from 'sharp'

const webpBuffer = await sharp(inputBuffer)
  .webp({ quality: 82 })
  .toBuffer()
```

### Limites Supabase Storage
- Plan gratuit : 1 Go
- Avec compression WebP 82% : facteur ~4-5 vs JPEG original
- Monitoring de l'espace utilisé recommandé mensuellement

---

## 7. Vercel

### Workflow Git
```
main     → Production (maisonsabathe.fr) — déploiement automatique
dev      → Staging (preview Vercel) — validation avant merge
feat/xxx → Preview deployment automatique sur PR
```

### Variables d'environnement (toutes dans le dashboard Vercel)
```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
DATABASE_URL=
NEXTAUTH_SECRET=
NEXTAUTH_URL=
RESEND_API_KEY=
NEXT_PUBLIC_SITE_URL=
```

- Fichier `.env.example` committé avec les clés sans valeurs
- Jamais committer `.env.local`

---

## 8. Sécurité — checklist

### Backend
- [ ] Validation Zod côté serveur sur tous les inputs
- [ ] Rate limiting sur les routes publiques (formulaires, connexion admin)
- [ ] Honeypot anti-spam sur tous les formulaires publics
- [ ] CORS configuré
- [ ] Headers de sécurité dans `next.config.js`
- [ ] RLS Supabase activé et testé
- [ ] Variables sensibles dans env vars uniquement
- [ ] Rôle admin vérifié côté serveur à chaque requête

### Frontend
- [ ] Jamais de token en localStorage
- [ ] Validation côté client (UX) + côté serveur (sécurité)
- [ ] Pas de données sensibles dans les URLs
- [ ] Pages admin exclues du crawl (noindex + hors sitemap)

---

## 9. Structure des dossiers

```
/
├── app/
│   ├── (public)/           Routes publiques du site
│   ├── (admin)/gestion/    Routes admin protégées
│   └── api/                API Routes (si nécessaire)
├── components/
│   ├── ui/                 shadcn/ui (ne pas modifier directement)
│   ├── layout/             Header, Footer, Nav
│   └── features/           Composants métier
├── emails/                 Templates React Email (4 templates)
├── lib/
│   ├── supabase.ts         Client Supabase serveur (service role)
│   ├── supabase-browser.ts Client Supabase navigateur (anon key)
│   ├── resend.ts
│   └── utils.ts
├── supabase/
│   └── migrations/         Migrations SQL versionnées
├── public/                 Assets statiques (logo, favicon, icônes)
├── skills/                 Documentation tâches récurrentes
├── types/
│   ├── supabase.ts         Types générés par Supabase CLI
│   └── index.ts            Types TypeScript globaux
├── BRIEF.md
├── CLAUDE.md
├── STACK.md
├── CONTEXT.md
├── BACKLOG.md
├── CHANGELOG.md
├── ANOMALIES.md
└── DESIGN.md
```

---

## 10. Performance cibles

- Score Lighthouse mobile > 90 (Performance, SEO, Accessibilité)
- LCP < 2,5s
- INP < 200ms
- CLS < 0,1
- Toutes les images en WebP via `next/image`
- `priority` sur les images hero
- Fonts via `next/font` (pas de CDN externe)

# CLAUDE.md — Maison Sabathé

> Ce fichier est lu par Claude Code à chaque session.
> Il définit les règles permanentes du projet. Ne pas modifier sans raison valable.

---

## Projet

Site web Maison Sabathé — boucherie artisanale à Ségoufielle (32600).
Refonte complète avec back-office 100% administrable.
**Référence complète** : lire `BRIEF.md` avant toute intervention.

---

## Stack

- Next.js 14+ App Router + TypeScript strict
- Tailwind CSS + shadcn/ui
- Supabase (base de données + storage + auth)
- Resend + React Email
- Supabase Storage + sharp (images WebP)
- Vercel

---

## Règles absolues — ne jamais enfreindre

### Code
- App Router uniquement, jamais Pages Router
- Server Components par défaut — `"use client"` uniquement si strictement nécessaire
- Pas de `any` TypeScript
- Validation Zod côté serveur sur tous les inputs sans exception
- Jamais de logique métier dans les composants UI
- Soft delete (`deleted_at`) sur toutes les entités importantes — jamais de suppression définitive en production
- UUIDs/CUIDs pour tous les IDs exposés dans les URLs

### Authentification admin
- **Supabase Auth uniquement** — NextAuth v5 est interdit dans ce projet
- Sessions gérées nativement par Supabase Auth
- Middleware de protection sur toutes les routes `/gestion/*`
- Rôle admin vérifié côté serveur à chaque requête protégée
- Jamais de token ou donnée sensible en localStorage
- Rate limiting sur la route de connexion
- Déconnexion automatique après inactivité

### Sécurité générale
- Honeypot sur tous les formulaires publics
- Rate limiting sur tous les endpoints publics
- Jamais de détails techniques exposés au client en cas d'erreur
- Variables sensibles uniquement dans les env vars, jamais dans le code

### Images
- Toute image uploadée → conversion WebP via sharp (qualité 82%) avant stockage Supabase
- Toujours utiliser `next/image` pour l'affichage
- `priority` obligatoire sur les images hero (LCP)

### Emails
- Envoi email non bloquant : si Resend échoue, la commande/message est quand même enregistré
- Erreur Resend → loggée côté serveur, pas exposée au client

### Base de données
- **Prisma est STRICTEMENT INTERDIT dans ce projet**
- **Toute interaction avec la base de données doit passer UNIQUEMENT par le client Supabase**
- Jamais modifier la BDD à la main en production
- Utiliser la CLI Supabase pour les migrations (`supabase migration new`)
- RLS Supabase activé et testé sur toutes les tables
- Toujours inclure `deleted_at` pour les soft deletes
- Toujours inclure `created_at` et `updated_at` sur toutes les tables

---

## Conventions de code

### Nommage
- Composants React : PascalCase (`ProductCard.tsx`)
- Fonctions et variables : camelCase (`getProductBySlug`)
- Fichiers (hors composants) : kebab-case (`product-card.tsx`)
- Tables Supabase : snake_case singulier (`produit`, `lot_flash`)
- Clés de paramètres : snake_case (`hero_titre`)

### Structure des dossiers
```
/app
  /(public)/          Routes publiques
  /(admin)/gestion/   Routes admin protégées
  /api/               API Routes
/components
  /ui/                shadcn/ui (ne pas modifier)
  /layout/            Header, Footer, Nav
  /features/          Composants métier
/emails/              Templates React Email
/lib/                 Clients (supabase, resend, utils)
/types/               Types TypeScript globaux
/skills/              Documentation des tâches récurrentes
/supabase/            Migrations et types générés
```

### Patterns à respecter
- Server Actions pour toutes les mutations (pas de routes API sauf si nécessaire)
- `try/catch` sur toutes les opérations async
- Messages d'erreur utilisateur : toujours en français, jamais de stack trace
- Logs serveur : toujours loguer les erreurs avec contexte

---

## Travailler sur ce projet

### Avant de commencer une tâche
1. Lire ce fichier
2. Lire `BRIEF.md` si la tâche touche au métier ou à l'architecture
3. Lire le skill concerné dans `/skills/` si disponible
4. Vérifier `CHANGELOG.md` pour comprendre l'état actuel

### Signaler un bug
Utiliser le template dans `ANOMALIES.md`

### Proposer une évolution
1. Vérifier que ça ne contredit pas une décision dans `BRIEF.md`
2. Si oui, en discuter avant de coder
3. Documenter la décision dans `BRIEF.md` section "Décisions"
4. Ajouter une entrée dans `CHANGELOG.md`

### Branches Git
```
main     → Production — jamais de push direct
dev      → Staging — merge via PR depuis feat/*
feat/xxx → Une branche par fonctionnalité
fix/xxx  → Une branche par correction de bug
```

### Avant chaque merge sur main
- Build OK (`npm run build`)
- TypeScript sans erreur (`npx tsc --noEmit`)
- Lint OK (`npm run lint`)
- Test manuel du flux complet sur la branche dev

---

## Domaine métier — rappels clés

- **Paiement** : en magasin au retrait uniquement, jamais en ligne
- **Pas de compte client** : panier en cookie navigateur
- **Numéro de commande** : format `SAB-YYYY-XXXX`
- **Lot flash** : mardi et jeudi uniquement, un seul actif par créneau
- **Rupture de stock** : produit visible mais non commandable, retiré du panier si déjà dedans
- **Créneau de retrait** : commande avant 12h → retrait dès 15h / après 12h → retrait dès le lendemain 8h30
- **Menu du moment / Suggestions des fêtes** : une seule entrée active à la fois, les autres en brouillon
- **Images** : WebP 82% systématiquement, stockage Supabase Storage
- **Admin URL** : `/gestion/` — exclue du crawl et du sitemap
- **Image produit** : une seule image par fiche produit individuel
- **Galerie** : lots pérennes, lots de saison, lot flash, traiteur, menu du moment, suggestions des fêtes

## UI/UX — règle fondamentale

Les maquettes définissent le **contenu et les fonctionnalités**, pas le positionnement exact.
- **Mobile first** obligatoire sur toutes les pages
- Proposer la meilleure structure UI/UX possible
- Cohérence des patterns entre pages de même type
- Call-to-action toujours visibles et accessibles

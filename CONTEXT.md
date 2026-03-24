# CONTEXT.md — Maison Sabathé

> Conventions de code, décisions d'architecture et leur justification.
> Mis à jour à chaque décision importante.

---

## Conventions de code

### TypeScript
- Strict mode activé, pas de `any`
- Types dans `/types/` pour les types globaux
- Types locaux définis dans le fichier qui les utilise
- Préférer les `interface` aux `type` pour les objets

### Composants React
- PascalCase : `ProductCard.tsx`, `AdminHeader.tsx`
- Un composant par fichier
- Props typées avec interface dédiée
- Server Component par défaut — ajouter `"use client"` uniquement si nécessaire (événements, état local, hooks)

### Fichiers et dossiers
- kebab-case pour les fichiers non-composants : `product-utils.ts`
- Regrouper par feature dans `/components/features/`

### Fonctions
- camelCase : `getProductBySlug`, `createCommande`
- Fonctions de données dans `/lib/`
- Server Actions dans le fichier du composant ou dans `/app/actions/`

### Styles
- Tailwind uniquement, pas de CSS inline sauf exception justifiée
- Pas de fichiers CSS séparés sauf variables de thème globales
- Classes Tailwind ordonnées : layout → spacing → typography → colors → states

---

## Décisions d'architecture

### Pourquoi NextAuth v5 plutôt que Clerk
Clerk est surdimensionné pour un admin avec 2-3 utilisateurs maximum. NextAuth v5 est open source, sans coût, et donne un contrôle total sur les sessions. La complexité de configuration est acceptable pour ce projet.

### Pourquoi Supabase Storage + sharp plutôt que Cloudinary
Le volume d'images est maîtrisable avec la conversion WebP (facteur ~4-5 de compression). Cloudinary apporterait des fonctionnalités inutiles ici et une dépendance externe supplémentaire. Si le stockage devient un problème, le passage au plan Supabase Pro (25 Go) est la première option.

### Pourquoi les paramètres en base (table Parametre) plutôt qu'en fichier
Le client doit pouvoir modifier tous les textes et contenus sans toucher au code. Stocker les paramètres en base permet l'édition depuis l'admin. Les paramètres sont cachés côté serveur pour éviter les requêtes répétées.

### Pourquoi soft delete plutôt que suppression définitive
Permet l'historique (lots flash, menus du moment réutilisables), évite les pertes accidentelles, et facilite le droit à l'effacement RGPD (on peut vraiment supprimer si demandé). En production, jamais de DELETE SQL direct.

### Pourquoi le panier en cookie plutôt qu'en base
Pas de compte client prévu — stocker le panier en base nécessiterait une identification. Le cookie est suffisant pour ce cas d'usage (durée paramétrable, contenu simple). Limites acceptées : panier perdu si cookies supprimés, non synchronisé entre appareils.

### Pourquoi `/gestion/` comme URL admin
`/admin` et `/dashboard` sont des URLs trop communes et facilement devinables par des bots. `/gestion/` est spécifique au projet tout en restant mémorisable pour le client.

### Pourquoi Menu du moment et Suggestions des fêtes = entrées multiples en base
Le boucher doit pouvoir réutiliser un menu précédent comme base, consulter l'historique, et republier rapidement. Une seule page dépubliée/republiée ne permettrait pas l'historique. La même logique s'applique aux lots flash.

### Pourquoi les nouvelles URLs pour les lots (`/lot-perenne/`, `/lot-saison/`)
L'architecture nouvelle sépare intentionnellement les produits des lots. Conserver `/produit/` pour les lots créerait une incohérence. Les redirections 301 depuis les anciennes URLs préservent le SEO.

---

## Variables d'environnement

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=           # URL publique Supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=      # Clé anon publique
SUPABASE_SERVICE_ROLE_KEY=          # Clé service — côté serveur uniquement

# Prisma
DATABASE_URL=                        # URL PostgreSQL Supabase

# NextAuth
NEXTAUTH_SECRET=                     # Secret JWT — générer avec openssl rand -base64 32
NEXTAUTH_URL=                        # URL du site (https://maisonsabathe.fr en prod)

# Resend
RESEND_API_KEY=                      # Clé API Resend

# Site
NEXT_PUBLIC_SITE_URL=                # URL publique du site
```

---

## Points d'attention récurrents

### Lors d'un ajout de champ en base
1. Modifier `schema.prisma`
2. Créer la migration : `npx prisma migrate dev --name description`
3. Mettre à jour les types TypeScript si nécessaire
4. Mettre à jour le formulaire admin correspondant
5. Mettre à jour le skill CRUD si le pattern change

### Lors d'un ajout de page publique
1. Créer la route dans `/app/(public)/`
2. Ajouter l'URL dans la liste du `BRIEF.md` section 3
3. Vérifier que la page est incluse dans `sitemap.xml`
4. Vérifier le titre SEO automatique

### Lors d'un ajout de paramètre admin
1. Ajouter la clé dans la table `Parametre` (migration Prisma)
2. Ajouter la clé dans la liste du `BRIEF.md` section 4
3. Ajouter le champ dans le formulaire admin correspondant
4. Documenter la clé dans ce fichier si non évidente

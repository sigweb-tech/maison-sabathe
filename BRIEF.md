# BRIEF.md — Maison Sabathé
# Refonte site web — Cahier des charges complet

> Document de référence du projet. À lire en intégralité avant toute intervention.
> Dernière mise à jour : 2025

---

## 1. Contexte du projet

**Client** : Maison Sabathé — boucherie artisanale à Ségoufielle (32600)
**Site actuel** : https://maisonsabathe.fr (WordPress / WooCommerce)
**Site livraison** : https://boucherie-sabathe.fr (site externe, on n'y touche pas)
**Objectif** : Refonte complète du site sur stack Next.js moderne avec back-office 100% administrable

### Ce que le nouveau site doit faire
- Présenter la boucherie, ses produits, ses lots, son offre traiteur
- Permettre la commande en ligne en click & collect (paiement en magasin au retrait)
- Rediriger vers le site de livraison à domicile existant
- Être entièrement administrable par le client sans compétences techniques
- Être maintenable et évolutif sur le long terme

### Règle UI/UX fondamentale
Les maquettes PowerPoint définissent le **contenu et les fonctionnalités** de chaque page, pas le positionnement exact des éléments. Claude Code doit proposer la meilleure structure possible pour l'UI/UX et l'expérience utilisateur, en respectant ces priorités :
- **Mobile first** — toutes les pages sont conçues d'abord pour mobile, puis adaptées desktop
- **Expérience utilisateur optimale** — navigation fluide, hiérarchie visuelle claire, call-to-action visibles
- **Cohérence** — mêmes patterns de mise en page sur les pages de même type
- Le positionnement dans les maquettes est indicatif, pas contraignant

### Ce que le site ne fait PAS
- Pas de paiement en ligne (Stripe non utilisé)
- Pas de compte client / espace personnel
- Pas de multilingue
- Pas de statistiques de vente intégrées (Google Analytics + export CSV suffisent)

---

## 2. Stack technique

| Rôle | Outil |
|---|---|
| Framework | Next.js 14+ App Router |
| Style | Tailwind CSS + shadcn/ui |
| Base de données | Supabase (PostgreSQL) |
| Authentification admin | Supabase Auth |
| Emails | Resend + React Email |
| Stockage médias | Supabase Storage (conversion WebP automatique via sharp) |
| Déploiement | Vercel |
| Repo | GitHub |

### Règles stack
- App Router uniquement, jamais Pages Router
- Server Components par défaut, `"use client"` uniquement si nécessaire
- TypeScript strict, pas de `any`
- Validation avec Zod côté serveur sur tous les inputs
- Soft deletes (`deleted_at`) sur toutes les entités importantes
- UUIDs pour tous les IDs exposés publiquement (`gen_random_uuid()`)
- `created_at` et `updated_at` sur toutes les tables
- **Prisma interdit** — toutes les interactions BDD via le client Supabase JS uniquement
- Migrations via la CLI Supabase, types générés via `supabase gen types typescript`

---

## 3. Architecture des URLs

### Règles générales
- URLs en minuscules, séparateurs tirets, pas d'accents
- Conserver les patterns du site actuel pour minimiser l'impact SEO
- Pages du parcours commande exclues de l'indexation (`noindex`)
- Page admin exclue du crawl

### Structure des URLs publiques

```
/                                    → Accueil
/notre-histoire/                     → Notre histoire
/nos-produits/                       → Catégories de produits
/categorie-produit/[slug]/           → Produits d'une catégorie
/produit/[slug]/                     → Fiche produit
/lot-perenne/[slug]/                 → Fiche lot pérenne
/lot-saison/[slug]/                  → Fiche lot de saison
/lot-flash/                          → Fiche lot flash actif
/lots-perennes/                      → Liste des lots pérennes
/lots-saisons/                       → Liste des lots de saison
/menu-du-moment/                     → Page menu du moment (si activé)
/suggestions-fetes/                  → Page suggestions des fêtes (si activé)
/traiteur/                           → Page traiteur
/click-collect/                      → Page click & collect
/partenaires/                        → Page partenaires
/faq/                                → FAQ
/mentions-legales/                   → Mentions légales
/politique-de-confidentialite/       → Politique de confidentialité
/conditions-generales-de-vente/      → CGV
```

### Parcours commande (noindex)
```
/panier/                             → Panier
/commander/                          → Formulaire de commande
/confirmation/                       → Confirmation de commande
```

### Admin (noindex + protégé)
```
/gestion/                            → Dashboard admin
/gestion/produits/                   → Gestion produits
/gestion/lots/                       → Gestion lots
/gestion/commandes/                  → Gestion commandes
/gestion/messages/                   → Messages formulaires contact
/gestion/pages/                      → Contenu des pages
/gestion/parametres/                 → Paramètres globaux
```

### Redirections 301
- Table de redirections à importer en masse depuis l'audit Excel client
- Interface de gestion dans l'admin pour les redirections ponctuelles futures
- Ancienne URL `/produit/[slug]/` pour les lots → redirige vers `/lot-perenne/[slug]/`

---

## 4. Schéma de données (SQL Supabase)

> Toutes les tables sont créées via des migrations SQL dans `/supabase/migrations/`.
> Types TypeScript générés via `supabase gen types typescript --local > types/supabase.ts`.
> Aucune syntaxe Prisma — SQL natif PostgreSQL uniquement.

### Tables principales

```sql
-- Activer l'extension UUID
create extension if not exists "pgcrypto";

-- Types énumérés
create type jour_flash as enum ('MARDI', 'JEUDI');
create type statut_commande as enum ('NOUVELLE', 'CONFIRMEE', 'PRETE', 'RETIREE');
create type type_message as enum ('TRAITEUR', 'MENU_DU_MOMENT', 'SUGGESTIONS_FETES');

-- Catégories de produits
create table categorie (
  id            uuid primary key default gen_random_uuid(),
  slug          text unique not null,
  nom           text not null,
  phrase_accroche text,
  image         text,
  ordre         integer default 0,
  mise_en_avant boolean default false,
  published     boolean default true,
  created_at    timestamptz default now(),
  updated_at    timestamptz default now(),
  deleted_at    timestamptz
);

-- Produits individuels
create table produit (
  id               uuid primary key default gen_random_uuid(),
  slug             text unique not null,
  nom              text not null,
  categorie_id     uuid references categorie(id),
  phrase_accroche  text,
  description      text,
  prix_min         numeric,
  prix_max         numeric,
  caracteristiques jsonb,  -- [{label: string, valeur: string}]
  informations     jsonb,  -- [string]
  options          jsonb,  -- [{label, sousOptions: [{label}]}]
  image            text,   -- URL unique Supabase Storage
  en_stock         boolean default true,
  ordre            integer default 0,
  published        boolean default true,
  created_at       timestamptz default now(),
  updated_at       timestamptz default now(),
  deleted_at       timestamptz
);

-- Lots pérennes
create table lot_perenne (
  id               uuid primary key default gen_random_uuid(),
  slug             text unique not null,
  nom              text not null,
  phrase_accroche  text,
  description      text,
  composition      text,
  prix_min         numeric,
  prix_max         numeric,
  caracteristiques jsonb,
  informations     jsonb,
  options          jsonb,
  images           jsonb,  -- [{url: string, legende: string}] galerie ordonnée
  en_stock         boolean default true,
  mise_en_avant    boolean default false,
  ordre            integer default 0,
  published        boolean default true,
  created_at       timestamptz default now(),
  updated_at       timestamptz default now(),
  deleted_at       timestamptz
);

-- Lots de saison
create table lot_saison (
  id               uuid primary key default gen_random_uuid(),
  slug             text unique not null,
  nom              text not null,
  phrase_accroche  text,
  description      text,
  composition      text,
  prix_min         numeric,
  prix_max         numeric,
  caracteristiques jsonb,
  informations     jsonb,
  options          jsonb,
  images           jsonb,  -- [{url: string, legende: string}] galerie ordonnée
  en_stock         boolean default true,
  date_debut       timestamptz,
  date_fin         timestamptz,
  published        boolean default true,
  created_at       timestamptz default now(),
  updated_at       timestamptz default now(),
  deleted_at       timestamptz
);

-- Lots flash
create table lot_flash (
  id               uuid primary key default gen_random_uuid(),
  slug             text unique not null,
  nom              text not null,
  phrase_accroche  text,
  description      text,
  prix_min         numeric,
  prix_max         numeric,
  caracteristiques jsonb,
  informations     jsonb,
  options          jsonb,
  images           jsonb,  -- [{url: string, legende: string}] galerie ordonnée
  en_stock         boolean default true,
  date_publication timestamptz not null,
  date_expiration  timestamptz not null,
  jour_semaine     jour_flash not null,
  published        boolean default true,
  created_at       timestamptz default now(),
  updated_at       timestamptz default now(),
  deleted_at       timestamptz
);

-- Commandes click & collect
create table commande (
  id            uuid primary key default gen_random_uuid(),
  numero        text unique not null,  -- format SAB-YYYY-XXXX
  statut        statut_commande default 'NOUVELLE',
  produits      jsonb not null,        -- snapshot des produits commandés
  sous_total    numeric not null,
  total         numeric not null,
  nom           text not null,
  prenom        text not null,
  ville         text not null,
  telephone     text not null,
  email         text not null,
  commentaire   text,
  date_retrait  timestamptz not null,
  heure_retrait text not null,
  created_at    timestamptz default now(),
  updated_at    timestamptz default now(),
  deleted_at    timestamptz
);

-- Messages formulaires de contact
create table message_contact (
  id          uuid primary key default gen_random_uuid(),
  type        type_message not null,
  nom         text not null,
  prenom      text not null,
  ville       text not null,
  telephone   text not null,
  email       text not null,
  commentaire text,
  lu          boolean default false,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now(),
  deleted_at  timestamptz
);

-- Produits traiteur (blocs image + titre + prix)
create table produit_traiteur (
  id         uuid primary key default gen_random_uuid(),
  image      text,
  titre      text not null,
  prix       text,  -- texte libre ex: "28€/kg"
  ordre      integer default 0,
  published  boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  deleted_at timestamptz
);

-- Menus du moment (plusieurs entrées, une seule active)
create table menu_du_moment (
  id           uuid primary key default gen_random_uuid(),
  titre        text not null,
  accroche     text,
  contenu      text,   -- HTML via éditeur riche
  images       jsonb,  -- [{url: string, legende: string}] galerie ordonnée
  confirmation text,   -- texte post-formulaire
  published    boolean default false,
  created_at   timestamptz default now(),
  updated_at   timestamptz default now(),
  deleted_at   timestamptz
);

-- Suggestions des fêtes (plusieurs entrées, une seule active)
create table suggestions_fetes (
  id           uuid primary key default gen_random_uuid(),
  titre        text not null,
  accroche     text,
  contenu      text,   -- HTML via éditeur riche
  images       jsonb,  -- [{url: string, legende: string}] galerie ordonnée
  confirmation text,   -- texte post-formulaire
  published    boolean default false,
  created_at   timestamptz default now(),
  updated_at   timestamptz default now(),
  deleted_at   timestamptz
);

-- Partenaires
create table partenaire (
  id          uuid primary key default gen_random_uuid(),
  nom         text not null,
  description text,
  image       text,
  lien        text,
  ordre       integer default 0,
  published   boolean default true,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now(),
  deleted_at  timestamptz
);

-- FAQ
create table faq_item (
  id         uuid primary key default gen_random_uuid(),
  question   text not null,
  reponse    text not null,
  ordre      integer default 0,
  published  boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  deleted_at timestamptz
);

-- Redirections 301
create table redirection (
  id           uuid primary key default gen_random_uuid(),
  ancienne_url text unique not null,
  nouvelle_url text not null,
  created_at   timestamptz default now()
);

-- Paramètres globaux du site
create table parametre (
  id         uuid primary key default gen_random_uuid(),
  cle        text unique not null,
  valeur     text not null,
  updated_at timestamptz default now()
);

-- Trigger updated_at automatique sur toutes les tables
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Appliquer le trigger sur toutes les tables concernées
create trigger set_updated_at before update on categorie for each row execute function update_updated_at();
create trigger set_updated_at before update on produit for each row execute function update_updated_at();
create trigger set_updated_at before update on lot_perenne for each row execute function update_updated_at();
create trigger set_updated_at before update on lot_saison for each row execute function update_updated_at();
create trigger set_updated_at before update on lot_flash for each row execute function update_updated_at();
create trigger set_updated_at before update on commande for each row execute function update_updated_at();
create trigger set_updated_at before update on message_contact for each row execute function update_updated_at();
create trigger set_updated_at before update on produit_traiteur for each row execute function update_updated_at();
create trigger set_updated_at before update on menu_du_moment for each row execute function update_updated_at();
create trigger set_updated_at before update on suggestions_fetes for each row execute function update_updated_at();
create trigger set_updated_at before update on partenaire for each row execute function update_updated_at();
create trigger set_updated_at before update on faq_item for each row execute function update_updated_at();
create trigger set_updated_at before update on parametre for each row execute function update_updated_at();
```

### Note sur l'authentification admin
Les comptes admin sont gérés directement par **Supabase Auth** — pas de table `admin_user` manuelle. La création des comptes se fait depuis le dashboard Supabase → Authentication → Users.

### Note sur les migrations
- Toutes les migrations dans `/supabase/migrations/`
- Créer une migration : `supabase migration new nom_de_la_migration`
- Appliquer : `supabase db push`
- Générer les types : `supabase gen types typescript --local > types/supabase.ts`

### Table Parametre — clés prévues
```
hero_titre
hero_sous_titre
hero_bouton_primaire_texte
hero_bouton_primaire_url
hero_bouton_secondaire_texte
hero_bouton_secondaire_url
hero_image
histoire_titre
histoire_texte
histoire_image
histoire_accroche_partenaires
histoire_vignette_image
histoire_vignette_titre
histoire_vignette_accroche
menu_moment_actif          // true/false
menu_moment_hero_image
menu_moment_titre
menu_moment_accroche
menu_moment_contenu        // contenu principal via éditeur riche (composition, prix...)
menu_moment_galerie        // [{url: string, legende: string}] — galerie ordonnée avec légende + lightbox desktop
menu_moment_confirmation   // texte affiché post-formulaire
suggestions_fetes_actif    // true/false
suggestions_fetes_hero_image
suggestions_fetes_titre
suggestions_fetes_accroche
suggestions_fetes_contenu  // contenu principal via éditeur riche (produits, catégories, prix...)
suggestions_fetes_galerie  // [{url: string, legende: string}] — galerie ordonnée avec légende + lightbox desktop
suggestions_fetes_confirmation
traiteur_hero_image
traiteur_accroche
traiteur_contenu           // contenu principal via éditeur riche
traiteur_confirmation
click_collect_hero_image
click_collect_etape1_picto
click_collect_etape1_texte
click_collect_etape2_picto
click_collect_etape2_texte
click_collect_etape3_picto
click_collect_etape3_texte
livraison_image
livraison_titre
livraison_sous_titre
livraison_bouton_texte
livraison_url
partenaires_hero_image
faq_hero_image
horaires_lundi
horaires_mardi_vendredi
horaires_samedi
adresse
telephone
email_contact
facebook_url
instagram_url
lien_livraison
google_analytics_id
google_avis_embed
rgpd_texte_formulaire
cookies_texte_bandeau
panier_texte_important
panier_duree_cookie       // en jours
commande_email_boucherie  // adresse(s) de notification
email_expediteur          // ex: commandes@maisonsabathe.fr
```

---

## 5. Règles métier

### Numérotation des commandes
- Format : `SAB-YYYY-XXXX` (ex: SAB-2025-0001)
- YYYY = année en cours
- XXXX = compteur incrémental remis à zéro chaque année
- Généré côté serveur à la validation du formulaire

### Créneaux de retrait
- Commande passée avant 12h → retrait possible à partir de 15h le jour même
- Commande passée après 12h → retrait possible à partir de 8h30 le lendemain
- Ces horaires sont paramétrables dans l'admin (clés : `retrait_heure_limite`, `retrait_delai_matin`, `retrait_delai_apres_midi`)
- Créneaux bloqués (jours fériés, fermetures) définis dans l'admin
- Si un créneau est bloqué après qu'une commande ait été passée dessus → la boucherie appelle le client manuellement (pas de gestion automatique)

### Lot flash
- Un seul lot flash actif à la fois par créneau (mardi / jeudi)
- Activation automatique à `datePublication`, expiration automatique à `dateExpiration`
- La section lot flash disparaît du site si aucun lot actif
- Interrupteur manuel de désactivation immédiate (rupture avant expiration)
- Historique des lots flash conservé en base (soft delete)

### Menu du moment & Suggestions des fêtes
- Plusieurs entrées possibles en base, une seule active à la fois
- Le champ `published` détermine laquelle est active
- Les autres restent en brouillon, réutilisables comme base
- Quand aucune entrée n'est active : la section disparaît de l'accueil et la page renvoie une 404

### Stock
- Interrupteur binaire par entité : `enStock: true/false`
- En rupture : produit/lot visible sur le site, badge "Rupture de stock" affiché, bouton "Ajouter au panier" désactivé
- Dans les listes (catégorie, lots) : badge "Rupture de stock" visible sur la vignette
- Si un produit passe en rupture alors qu'il est dans le panier d'un client → message d'erreur explicite à la validation du panier, le produit est automatiquement retiré du panier

### Panier
- Stocké en cookie navigateur (pas de compte client)
- Durée de conservation paramétrable dans l'admin (défaut : 7 jours)
- Pas d'authentification requise pour commander

### Catégories et lots "à la une"
- Maximum 3 catégories "à la une" sur l'accueil
- Maximum 3 lots pérennes "à la une" sur l'accueil
- Sélection via liste déroulante dans l'admin

### Images
- Toute image uploadée dans l'admin est convertie en WebP via `sharp` avant stockage
- Qualité de compression : 82%
- Nom de fichier : `[type]-[slug]-[timestamp].webp`
- Stockage dans Supabase Storage

### Règle image unique vs galerie
- **Image unique** : fiche produit individuel (un seul produit concerné)
- **Galerie d'images avec légende + lightbox desktop** : tout ce qui présente plusieurs produits
  - Fiches lots pérennes, lots de saison, lot flash
  - Page traiteur (blocs produits indépendants : image + titre + prix)
  - Page menu du moment
  - Page suggestions des fêtes
- Chaque image de galerie a une légende éditable dans l'admin
- L'ordre d'affichage des images dans chaque galerie est paramétrable (drag & drop)
- Sur desktop : clic sur une image → lightbox (agrandissement)
- Sur mobile : carousel ou grille selon le contexte

---

## 6. Emails transactionnels

### Email 1 — Confirmation client après commande click & collect
**Déclencheur** : soumission du formulaire de commande
**Destinataire** : email saisi par le client
**Expéditeur** : paramètre `email_expediteur`
**Objet** : `Confirmation de votre commande #[numero] — Maison Sabathé`
**Contenu** :
- Message de confirmation de réception
- Numéro de commande
- Récapitulatif des produits commandés
- Sous-total et total estimé
- Date et heure de retrait choisies
- Adresse de la boucherie
- Rappel : paiement en magasin au retrait
- Rappel : prix définitif communiqué au retrait (prix non contractuel)
- Horaires d'ouverture

### Email 2 — Notification boucherie après commande click & collect
**Déclencheur** : soumission du formulaire de commande
**Destinataire** : paramètre `commande_email_boucherie` (peut contenir plusieurs adresses)
**Expéditeur** : paramètre `email_expediteur`
**Objet** : `Nouvelle commande #[numero] — [prenom] [nom] — Retrait [date] à [heure]`
**Contenu** : toutes les informations du formulaire (produits, client, retrait, commentaire)
**Format** : lisible sur mobile, informations essentielles en premier

### Email 3 — Confirmation client après formulaire de contact
**Déclencheur** : soumission des formulaires traiteur / menu du moment / suggestions des fêtes
**Destinataire** : email saisi par le client
**Expéditeur** : paramètre `email_expediteur`
**Objet** : `Votre demande a bien été reçue — Maison Sabathé`
**Contenu** :
- Message de confirmation (texte paramétrable par type de formulaire)
- Rappel des informations saisies
- Message : "nous vous rappelons dans les meilleurs délais"
- Coordonnées de la boucherie

### Email 4 — Notification boucherie après formulaire de contact
**Déclencheur** : soumission des formulaires traiteur / menu du moment / suggestions des fêtes
**Destinataire** : paramètre `commande_email_boucherie`
**Expéditeur** : paramètre `email_expediteur`
**Objet** : `Nouvelle demande [type] — [prenom] [nom]`
**Contenu** : type de demande + toutes les informations saisies

### Règle importante
L'envoi d'email ne doit jamais bloquer la soumission du formulaire. Si Resend échoue, la commande/le message est quand même enregistré en base et l'utilisateur reçoit sa confirmation à l'écran. L'erreur est loggée côté serveur.

---

## 7. Sécurité

### Authentification admin
- **Supabase Auth uniquement** — NextAuth v5 interdit dans ce projet
- Email + mot de passe via Supabase Auth
- Sessions gérées nativement par Supabase SSR
- URL admin non devinable : `/gestion/`
- Rate limiting via Supabase Auth settings
- Déconnexion automatique après inactivité
- Rôle vérifié côté serveur sur chaque route protégée (middleware)
- Pages admin exclues du crawl (`noindex`, hors sitemap)

### Formulaires publics
- Validation stricte côté serveur avec Zod sur tous les champs
- Honeypot anti-spam sur tous les formulaires publics
- Rate limiting par IP : 3 soumissions par heure par formulaire
- Protection CSRF native via Server Actions Next.js
- Données jamais réinjectées dans une page sans échappement

### Base de données
- RLS Supabase activé et testé sur toutes les tables
- Policies RLS par opération (SELECT, INSERT, UPDATE, DELETE)
- Soft deletes sur toutes les entités importantes
- Jamais d'ID séquentiel exposé dans les URLs publiques (CUID)

### Général
- Variables sensibles uniquement dans les variables d'environnement Vercel
- Headers de sécurité configurés dans `next.config.js`
- Dépendances auditées régulièrement (`npm audit`)
- Logs des erreurs côté serveur (pas d'exposition de détails techniques au client)

---

## 8. RGPD & conformité

### Cookies
- Google Analytics ne se charge pas avant consentement explicite
- Bandeau cookies avec accepter / refuser
- Texte du bandeau paramétrable dans l'admin

### Données personnelles
- Données collectées : commandes (nom, prénom, ville, téléphone, email) + messages contact (mêmes champs)
- Durée de conservation : à définir dans la politique de confidentialité (suggestion : 2 ans)
- Suppression manuelle possible depuis l'admin (soft delete)
- Droit à l'effacement : suppression possible sur demande via l'admin
- Mention RGPD sur tous les formulaires avec case à cocher obligatoire
- Texte de la mention RGPD paramétrable dans l'admin

---

## 9. Back-office — périmètre complet

### Module 1 — Catalogue produits
- CRUD produits avec tous les champs définis au schéma
- Galerie d'images avec légende par image + lightbox desktop
- Ordre d'affichage des images dans la galerie (drag & drop)
- Gestion des catégories (CRUD + ordre d'affichage des blocs catégories)
- Ordre d'affichage des produits dans chaque catégorie
- Sélection des 3 catégories "à la une" sur l'accueil + ordre d'affichage
- Interrupteur en stock / rupture par produit
- Upload images avec conversion WebP automatique

### Module 2 — Lots
- CRUD lots pérennes + galerie d'images avec légende + lightbox desktop
- Ordre d'affichage des lots pérennes dans la liste
- Sélection des 3 lots pérennes "à la une" sur l'accueil + ordre d'affichage
- CRUD lots de saison + galerie d'images avec légende + lightbox desktop
- Ordre d'affichage des lots de saison dans la liste
- CRUD lots flash + galerie d'images avec légende + lightbox desktop
- Interrupteur en stock / rupture sur chaque type de lot
- Historique conservé, réutilisation possible comme base

### Module 3 — Page d'accueil
- Hero : image, titre, sous-titre, boutons
- Section menu du moment : activer/désactiver + contenu
- Section suggestions des fêtes : activer/désactiver + contenu
- Sélection des "à la une" (catégories + lots pérennes) + ordre d'affichage
- Section histoire : image, titre, phrase d'accroche (vignette accueil)

### Module 4 — Pages vitrines
- Notre histoire : hero, titre, texte, image sticky, accroche partenaires
- Click & collect : hero, étapes (pictos + textes), bloc livraison à domicile
- Menu du moment : hero, accroche, contenu riche (éditeur), galerie d'images avec légende + ordre d'affichage, texte confirmation post-formulaire
- Suggestions des fêtes : hero, accroche, contenu riche (éditeur), galerie d'images avec légende + ordre d'affichage, texte confirmation post-formulaire
- Traiteur : hero, accroche, blocs produits traiteur (CRUD : image + titre + prix au kg + ordre d'affichage), texte confirmation, mise en page deux colonnes (blocs produits gauche + accroche/formulaire droite)
- Partenaires : hero, liste partenaires (CRUD + ordre d'affichage des blocs)
- FAQ : hero, liste questions/réponses (CRUD + ordre d'affichage)

### Module 5 — Commandes & messages
- Liste des commandes click & collect (filtres par statut/date)
- Détail commande + changement de statut
- Export CSV des commandes
- Liste des messages formulaires de contact (par type)
- Badge de notification messages non lus
- Suppression des messages (soft delete)
- Export CSV des messages

### Module 6 — Emails transactionnels
- Édition des textes des 4 templates emails (objet + corps)
- Paramétrage adresse expéditeur
- Paramétrage adresse(s) destinataire boucherie

### Module 7 — Contenu texte & légal
- Mentions légales (titre + éditeur riche)
- Politique de confidentialité (titre + éditeur riche)
- CGV (titre + éditeur riche)
- Texte "informations importantes" du panier
- Texte mention RGPD des formulaires
- Texte bandeau cookies

### Module 8 — Informations boutique
- Horaires d'ouverture (par jour)
- Adresse, téléphone, email de contact
- URLs réseaux sociaux (Facebook, Instagram)
- URL site livraison à domicile

### Module 9 — Paramètres techniques
- Règles créneaux de retrait (heure limite, délais)
- Blocage créneaux exceptionnels (jours fériés, fermetures)
- Durée de vie cookie panier
- Google Analytics ID
- Code intégration avis Google
- Gestion des redirections 301
- Gestion des comptes admin (CRUD utilisateurs)

---

## 10. Migration depuis le site actuel

### Principe fondamental — règle absolue
**Le nouveau schéma dicte la migration, jamais l'inverse.**

- La migration s'adapte strictement au modèle cible défini en section 4
- Aucune décision de structure admin ou de schéma de données ne doit être dictée par l'ancien export WooCommerce
- Les données sources doivent être nettoyées, transformées et filtrées pour correspondre au nouveau modèle
- Tout cas ambigu ou non conforme doit être isolé dans un fichier séparé pour traitement manuel
- Si une donnée WooCommerce ne correspond à aucun champ du nouveau schéma → elle est ignorée, pas le schéma qui s'adapte

### Données à migrer
- Tous les produits WooCommerce → table `produit`
- Toutes les catégories → table `categorie`
- Tous les lots (actuellement dans la catégorie "lots") → table `lot_perenne`
- Toutes les images → Supabase Storage (avec conversion WebP)

### Méthode
1. Export CSV des produits depuis WooCommerce (admin WordPress)
2. Récupération des images via FTP (`/wp-content/uploads/`)
3. Script d'import Node.js qui :
   - Lit le CSV WooCommerce
   - Mappe les champs vers le schéma SQL Supabase (BRIEF.md section 4)
   - Génère les slugs depuis les noms
   - Convertit les images en WebP via sharp
   - Upload les images dans Supabase Storage
   - Insère les données en base via le client Supabase JS
4. Import de la table de redirections 301 depuis l'audit Excel

### Redirections 301 prioritaires
- `/produit/[slug]/` pour les lots → `/lot-perenne/[slug]/`
- `/categorie-produit/[slug]/` → `/categorie-produit/[slug]/` (inchangé)
- `/categorie-produit/lots/` → `/lots-perennes/`
- Pages supprimées (actualités, project/, étiquettes) → `/`

---

## 11. SEO

### Titres de pages (générés automatiquement)
- Fiche produit : `[Nom du produit] — Maison Sabathé`
- Catégorie : `[Nom de la catégorie] — Maison Sabathé`
- Lot pérenne : `[Nom du lot] — Maison Sabathé`
- Lot de saison : `[Nom du lot] — Maison Sabathé`
- Lot flash : `Lot flash du [jour] — Maison Sabathé`
- Pages fixes : titre défini dans l'admin

### Autres éléments SEO
- `sitemap.xml` généré dynamiquement (toutes les pages publiques sauf noindex)
- `robots.txt` excluant `/gestion/` et le parcours commande
- Balises Open Graph sur toutes les pages
- Balise `canonical` sur chaque page
- Alt text sur toutes les images (nom du produit/lot par défaut)
- Schema.org JSON-LD sur l'accueil et les fiches produit

---

## 12. Performance

- Images en WebP, servies via `next/image` avec `fill` + `sizes`
- `priority` sur les images hero (LCP)
- Fonts via `next/font`
- Score Lighthouse cible : > 90 mobile sur Performance, SEO, Accessibilité
- Core Web Vitals : LCP < 2,5s, INP < 200ms, CLS < 0,1

---

## 13. Monitoring & disponibilité

- Uptime Robot configuré sur `maisonsabathe.fr` — alerte email si le site ne répond plus
- Vercel Analytics activé
- Google Search Console configuré après mise en production
- Logs d'erreurs serveur consultables dans Vercel

---

## 14. Sauvegardes

- Supabase plan gratuit : pas de backup automatique → prévoir un script de backup hebdomadaire de la base PostgreSQL
- Images Supabase Storage : export manuel possible depuis le dashboard Supabase
- Code source versionné sur GitHub (protection de la branche `main`)

---

## 15. Environnements

```
main   → Production (maisonsabathe.fr) — déploiement automatique
dev    → Staging (preview Vercel) — validation client avant merge
feat/* → Branches feature — preview deployment automatique sur PR
```

### Variables d'environnement requises
```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
RESEND_API_KEY=
NEXT_PUBLIC_SITE_URL=
```

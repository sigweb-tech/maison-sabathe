# CHANGELOG.md — Maison Sabathé

> Historique des modifications importantes du projet.
> Mis à jour à chaque évolution significative, correction de bug notable, ou décision d'architecture.
> Format : [date] — [type] — [description] — [auteur/contexte]

---

## Format d'entrée

```
## [YYYY-MM-DD] — [TYPE] — [Titre court]

**Type** : INIT | FEATURE | FIX | SECURITY | PERF | MIGRATION | CONFIG | BREAKING
**Auteur** : [nom ou "Claude Code"]
**Contexte** : [pourquoi ce changement]

### Ce qui a changé
- ...

### Impact
- Pages / fonctionnalités affectées : ...
- Migrations Prisma : oui/non
- Variables d'environnement : ajoutées/modifiées/supprimées

### Tests effectués
- ...

### Notes
- ...
```

---

## [2025] — INIT — Initialisation du projet

**Type** : INIT
**Contexte** : Refonte complète du site maisonsabathe.fr depuis WordPress/WooCommerce vers Next.js 14.

### Décisions initiales
- Stack : Next.js 14 + Supabase + Prisma + NextAuth v5 + Resend + Vercel
- Pas de paiement en ligne (Stripe non utilisé)
- Pas de compte client (panier en cookie)
- Images converties en WebP via sharp avant stockage Supabase
- URL admin : `/gestion/`
- Numéro de commande : format `SAB-YYYY-XXXX`

### Référence
- BRIEF.md version initiale
- Audit Excel du site actuel
- Maquettes PowerPoint v7

---

## [2026-03-25] — FEATURE — Page produit publique `/produit/[slug]`

**Type** : FEATURE
**Auteur** : Claude Code
**Contexte** : Première version de la fiche produit publique — front office branchée sur les vraies données Supabase.

### Ce qui a changé
- Création de `app/(public)/produit/[slug]/page.tsx` — page serveur avec fetch Supabase, 404 propre, `generateMetadata`
- Création de `app/(public)/produit/[slug]/_purchase-panel.tsx` — composant client pour options, quantité, CTA
- Helper `formatPrix` pour `type_prix` (fixe / a_partir_de / fourchette) avec format français
- Filtrage défensif des champs JSONB (`caracteristiques`, `informations`, `options`) avant affichage
- Layout 3 colonnes desktop (`lg:grid-cols-[2fr_2fr_280px]`), colonne unique mobile
- Reorder CSS `order-{n}` : specs après CTA sur mobile, avant sur desktop

### Impact
- Pages / fonctionnalités affectées : nouvelle route publique `/produit/[slug]`
- Migrations BDD : aucune
- Variables d'environnement : aucune

### Notes
- Bouton "Ajouter au panier" provisoirement désactivé — à brancher quand le système panier sera en place
- CTA panier affiche "Commande en ligne bientôt disponible"

---

## [2026-03-25] — FIX — Correction route fiche produit (pluriel → singulier)

**Type** : FIX
**Auteur** : Claude Code
**Contexte** : La page avait été créée à `app/produits/[slug]/` (pluriel), générant la route `/produits/[slug]`. BRIEF.md section 3 impose `/produit/[slug]/` (singulier). De plus, CLAUDE.md impose `app/(public)/` pour les routes publiques.

### Ce qui a changé
- Suppression de `app/produits/[slug]/` (mauvais emplacement)
- Création de `app/(public)/produit/[slug]/` (route et groupe corrects)

### Impact
- Route `/produits/[slug]` supprimée, remplacée par `/produit/[slug]`
- Cohérence avec les URLs du BRIEF.md section 3

---

## [2026-03-25] — FEATURE — Refonte UX/UI fiche produit `/produit/[slug]`

**Type** : FEATURE
**Auteur** : Claude Code
**Contexte** : Refonte complète de la fiche produit publique pour conformité DESIGN.md, BRIEF.md section 5, et contenu finalisé.

### Ce qui a changé
- Suppression : encadré "Click & Collect", encadré "Maison Sabathé", liens "Tous nos produits" et "Nos lots"
- Sidebar réduite à 2 liens : "Voir le panier" (`/panier`) + "Lots de saison" (`/lots-saisons`)
- Badge "Rupture de stock" positionné sur l'image (DESIGN.md spec)
- Phrase d'accroche en Playfair Display italic (DESIGN.md spec)
- Bouton CTA : `bg-beige-dore text-charbon` (DESIGN.md spec — pas text-white)
- Caractéristiques affichées en liste `divide-y` (plus aérée)
- Icônes Lucide React (ShoppingCart, Leaf)
- Prix dynamique déplacé dans `_purchase-panel.tsx` : recalcul en temps réel selon options sélectionnées × quantité
- Pour `fixe` : affichage `X € × qty = total` dès qty > 1
- Pour `fourchette`/`a_partir_de` : affichage statique tant qu'aucune option n'est sélectionnée

### Impact
- Pages / fonctionnalités affectées : `/produit/[slug]`
- Migrations BDD : aucune
- Variables d'environnement : aucune

---

## [2026-03-25] — FEATURE — Socle public : layout + catalogue produits

**Type** : FEATURE
**Auteur** : Claude Code
**Contexte** : Création du socle public (layout, header, footer, page catalogue).

### Ce qui a changé
- `app/(public)/layout.tsx` — layout flex column min-h-screen, header sticky + footer
- `app/(public)/_header.tsx` — client component : nav desktop + menu mobile hamburger, lien panier placeholder
- `app/(public)/_footer.tsx` — coordonnées placeholder, liens utiles, copyright
- `app/(public)/nos-produits/page.tsx` — catalogue produits publiés (published + !deleted_at), grille responsive, cards avec image/nom/prix/badge rupture

### Notes
- Coordonnées footer en dur (placeholder) — à brancher sur `parametres` table plus tard
- `/nos-produits/` affiche les produits directement (MVP) — BRIEF.md prévoit une page catégories à ce niveau, à refactoriser quand la page `/categorie-produit/[slug]/` sera créée

---

## [2026-03-25] — FEATURE — Page d'accueil `/`

**Type** : FEATURE
**Auteur** : Claude Code
**Contexte** : Création de la page d'accueil publique — socle MVP.

### Sections créées
- Hero : proposition de valeur + 2 CTA (nos-produits + click-collect)
- Réassurance rapide : 3 points en bandeau (artisanal, local, click&collect)
- Catégories mises en avant : fetch Supabase (`mise_en_avant=true`), fallback statique si vide
- Click & Collect : process en 3 étapes + horaires
- Savoir-faire / Traiteur : bloc sombre charbon
- Réassurance détaillée : 3 cartes (artisanat, père & fils, local)
- CTA final : section beige-doré

### Notes
- 1 seul fetch DB (catégories mise_en_avant) — reste 100% statique
- Les catégories pointent vers `/categorie-produit/[slug]` (route non encore créée)
- Héro sans image réelle — fond charbon + radial gradient décoratif → remplacer par vraie image hero quand disponible

---

## [2026-03-25] — FEATURE — Page produits par catégorie `/nos-produits/[slug]`

**Type** : FEATURE
**Auteur** : Claude Code
**Contexte** : Déblocage des liens catégories depuis la home (cards mise_en_avant → 404). Création de la route conforme FRONT_BRIEF.md "PAGE : PRODUITS D'UNE CATÉGORIE".

### Ce qui a changé
- Création de `app/(public)/nos-produits/[slug]/page.tsx` — page serveur, 404 si catégorie absente/inactive
- `generateMetadata` dynamique (titre + description depuis la catégorie)
- Fetch parallèle (`Promise.all`) : produits de la catégorie + lot flash actif
- Lot flash affiché en bandeau conditionnel (même logique que la home)
- Grille produits : image, nom, badge rupture — pattern identique à `/nos-produits`
- Lien retour `/nos-produits`, liens footer vers `/lots-perennes` et `/lots-saisons`

### Impact
- Pages / fonctionnalités affectées : nouvelle route `/nos-produits/[slug]`
- Migrations BDD : aucune
- Variables d'environnement : aucune

---

## [2026-03-25] — FEATURE — Page `/lots-perennes`

**Type** : FEATURE
**Auteur** : Claude Code
**Contexte** : Route manquante liée depuis header, home (section 7) et `/nos-produits/[slug]`.

### Ce qui a changé
- Création de `app/(public)/lots-perennes/page.tsx` — page serveur, fetch tous lots publiés + lot flash actif en parallèle
- Grille lots : image, titre, phrase d'accroche, badge rupture, lien `/lot-perenne/[slug]`
- Lot flash conditionnel (même pattern que home et `/nos-produits/[slug]`)
- Liens de navigation : `/nos-produits` + `/lots-saisons`

### Impact
- Pages / fonctionnalités affectées : nouvelle route `/lots-perennes`
- Migrations BDD : aucune
- Variables d'environnement : aucune

---

## [2026-03-25] — FIX — Correction `/nos-produits` : catégories au lieu des produits

**Type** : FIX
**Auteur** : Claude Code
**Contexte** : `/nos-produits` affichait les produits directement (MVP). FRONT_BRIEF.md impose la liste des catégories à cette URL.

### Ce qui a changé
- Réécriture de `app/(public)/nos-produits/page.tsx` : fetch catégories publiées au lieu des produits
- Affichage en grille image-overlay (même pattern que les cards catégories sur la home)
- Lot flash conditionnel ajouté (était absent dans le MVP)
- Liens de navigation : `/lots-perennes` + `/lots-saisons`
- Route `/nos-produits/[slug]` non modifiée

### Impact
- `/nos-produits` : avant = liste produits bruts, après = liste catégories → `/nos-produits/[slug]`
- Tous les liens existants vers `/nos-produits` pointent maintenant vers la page catégories (correct)
- Migrations BDD : aucune

---

## [2026-03-25] — FEATURE — Page `/lots-saisons`

**Type** : FEATURE
**Auteur** : Claude Code
**Contexte** : Symétrique de `/lots-perennes`. Route manquante liée depuis header, home, `/lots-perennes` et `/nos-produits/[slug]`.

### Ce qui a changé
- Création de `app/(public)/lots-saisons/page.tsx` — structure identique à `/lots-perennes`
- Table Supabase : `lots_saisons` (au lieu de `lots_perennes`)
- Liens cards vers `/lot-saison/[slug]`
- Navigation : `/nos-produits` + `/lots-perennes`

### Impact
- Nouvelle route `/lots-saisons`
- Migrations BDD : aucune

---

## [2026-03-25] — FEATURE — Page `/notre-histoire`

**Type** : FEATURE
**Auteur** : Claude Code
**Contexte** : Route liée depuis le header et la section Histoire de la home.

### Ce qui a changé
- Création de `app/(public)/notre-histoire/page.tsx` — page statique
- Hero charbon avec titre + surtitre
- Bloc principal : image sticky desktop (`lg:sticky lg:top-24`) + texte côté droit
- Contenu statique placeholder — à remplacer par contenu réel client
- Lien `/partenaires` en fin de page (FRONT_BRIEF.md spec)

### Notes
- Image placeholder (fond beige + texte) — à remplacer par vraie photo quand disponible
- Contenu textuel sobre et humain — à valider / ajuster avec le client

---

## [2026-03-25] — FEATURE — Page `/click-collect`

**Type** : FEATURE
**Auteur** : Claude Code
**Contexte** : Route liée depuis le header (CTA principal) et le hero de la home.

### Ce qui a changé
- Création de `app/(public)/click-collect/page.tsx` — page statique
- Hero 1 : charbon, titre + sous-titre
- Titre explicatif + 3 étapes avec pictos Lucide (ShoppingBag, CalendarCheck, Store)
- Liens vers `/nos-produits`, `/lots-perennes`, `/lots-saisons`
- Second hero distinct : charbon, CTA externe vers `boucherie-sabathe.fr` (livraison à domicile)
- Horaires de retrait intégrés dans l'étape 2 (règle métier BRIEF.md : avant 12h → 15h / après 12h → 8h30 lendemain)

---

## [2026-03-25] — FEATURE — Page `/traiteur`

**Type** : FEATURE
**Auteur** : Claude Code
**Contexte** : Route présente dans le header nav, non encore créée.

### Ce qui a changé
- `app/(public)/traiteur/page.tsx` — page serveur, fetch `produits_traiteur`
- `app/(public)/traiteur/_galerie.tsx` — client, grille produits + lightbox (useState)
- `app/(public)/traiteur/_contact-form.tsx` — client, formulaire avec `useActionState`
- `app/(public)/traiteur/actions.ts` — server action placeholder (validation minimale, TODO Resend + Supabase)
- Honeypot sur le formulaire (champ `_hp` caché)
- Structure ordre strict : accroche → hero → produits → formulaire → liens

### Notes
- Server action non connectée (retourne `success` sans traitement réel) — à brancher avec Resend + Supabase
- `vert-fond` et `vert-sobre` utilisés pour le message de succès — vérifier existence dans tailwind.config.ts

---

## [2026-03-25] — FEATURE — Pages légales

**Type** : FEATURE
**Auteur** : Claude Code
**Contexte** : Routes liées depuis le footer, contenu via éditeur riche (FRONT_BRIEF.md).

### Ce qui a changé
- `app/(public)/mentions-legales/page.tsx`
- `app/(public)/politique-de-confidentialite/page.tsx`
- `app/(public)/conditions-generales-de-vente/page.tsx`

### Fonctionnement
- Contenu stocké dans `parametres` (clés : `mentions_legales`, `politique_confidentialite`, `cgv`)
- Affiché via `dangerouslySetInnerHTML` (source admin uniquement — HTML de confiance)
- Fallback placeholder si clé absente
- `robots: noindex` sur les 3 pages

### Notes
- Contenu à renseigner depuis l'admin (page Paramètres à créer)
- `prose` Tailwind Typography requis — si non installé, le rendu HTML sera basique mais fonctionnel

---

## [2026-03-25] — FEATURE — Page `/faq`

**Type** : FEATURE
**Auteur** : Claude Code
**Contexte** : Route liée depuis le footer.

### Ce qui a changé
- Création de `app/(public)/faq/page.tsx` — page serveur
- Fetch `faq_items` (published + !deleted_at, ordre ASC)
- Fallback statique (5 questions) si table vide
- Accordéon `<details>/<summary>` natif — zéro JS client, accessible
- Chevron CSS `group-open:rotate-180` via classe Tailwind

---

## [2026-03-25] — FEATURE — Page `/partenaires`

**Type** : FEATURE
**Auteur** : Claude Code
**Contexte** : Route liée depuis le footer et `/notre-histoire`.

### Ce qui a changé
- Création de `app/(public)/partenaires/page.tsx` — page serveur
- Fetch `partenaires` (published + !deleted_at, ordre ASC)
- Grille responsive 1→2→3 colonnes : image, nom, description
- Lien optionnel : si `lien` renseigné → carte cliquable (`<a target="_blank">`)
- Fallback message si table vide

---

## [2026-03-25] — FEATURE — Page `/lot-perenne/[slug]`

**Type** : FEATURE
**Auteur** : Claude Code
**Contexte** : Fiche lot pérenne — structure identique produit + galerie images (FRONT_BRIEF.md).

### Ce qui a changé
- `app/(public)/lot-perenne/[slug]/page.tsx` — serveur, 404, generateMetadata
- `app/(public)/lot-perenne/[slug]/_galerie.tsx` — client, image principale + miniatures + lightbox
- `app/(public)/lot-perenne/[slug]/_purchase-panel.tsx` — client, adapté sans type_prix (dérivé prix_min/max), options sans prix
- Layout 3 colonnes identique à fiche produit (galerie sticky / détails / sidebar)
- Champ `composition` affiché s'il est renseigné
- Sidebar : Voir le panier + Nos produits + Lots de saisons

---

## [2026-03-25] — FEATURE — Page `/lot-saison/[slug]`

**Type** : FEATURE
**Auteur** : Claude Code
**Contexte** : Symétrique de `/lot-perenne/[slug]`, table `lots_saison` (singulier).

### Ce qui a changé
- `app/(public)/lot-saison/[slug]/page.tsx` — serveur, 404, generateMetadata
- `app/(public)/lot-saison/[slug]/_galerie.tsx` — identique lot-perenne
- `app/(public)/lot-saison/[slug]/_purchase-panel.tsx` — identique lot-perenne
- Sidebar : Voir le panier + Nos produits + Lots pérennes

### Fix inclus
- `app/(public)/lots-saisons/page.tsx` : table corrigée `lots_saisons` → `lots_saison` + ordre corrigé `ordre` → `created_at DESC` (pas de colonne `ordre` sur cette table)

---

## [2026-03-25] — FEATURE — Page `/lot-flash/[slug]`

**Type** : FEATURE
**Auteur** : Claude Code
**Contexte** : Lot flash = contenu dynamique par slug (FRONT_BRIEF.md mis à jour).

### Ce qui a changé
- `app/(public)/lot-flash/[slug]/page.tsx` — serveur, 404 si absent/inactif/non publié
- `app/(public)/lot-flash/[slug]/_galerie.tsx` — identique lots
- `app/(public)/lot-flash/[slug]/_purchase-panel.tsx` — identique lots

### Comportement 404
- `published = true` + `deleted_at IS NULL` + `date_publication <= now` + `date_expiration > now`
- Un lot expiré ou pas encore actif renvoie 404

### Spécificités lot flash
- Badge "Offre limitée — Mardi/Jeudi" en haut de fiche
- Pas de champ `composition` (absent du schéma)
- Sidebar : 4 liens (panier + nos-produits + lots-perennes + lots-saisons)

---

## [2026-03-25] — FEATURE — Page `/menu-du-moment/[slug]` + migration slug

**Type** : FEATURE
**Auteur** : Claude Code
**Contexte** : Route dynamique par slug — tables menus_du_moment et suggestions_fetes n'avaient pas de slug.

### Ce qui a changé
- `supabase/migrations/003_menus_fetes_slug.sql` — ajout colonne `slug` sur `menus_du_moment` et `suggestions_fetes`
- `app/(public)/menu-du-moment/[slug]/page.tsx` — serveur, 404, generateMetadata
- `app/(public)/menu-du-moment/[slug]/_galerie.tsx` — client, galerie + légende + lightbox
- `app/(public)/menu-du-moment/[slug]/_contact-form.tsx` — client, useActionState
- `app/(public)/menu-du-moment/[slug]/actions.ts` — server action placeholder (TODO Resend + Supabase)

### Notes
- Hero utilise la première image en fond si disponible
- Message de confirmation personnalisable via champ `confirmation` en base
- Contenu riche affiché via dangerouslySetInnerHTML (source admin uniquement)

---

*Les entrées suivantes seront ajoutées au fil du développement.*

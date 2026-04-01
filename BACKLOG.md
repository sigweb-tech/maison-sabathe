# BACKLOG.md — Maison Sabathé

> Checklist de lancement + suivi des évolutions.
> Document vivant — mis à jour à chaque sprint.

---

## Phase 1 — Fondations

- [ ] Initialisation Next.js 14 + TypeScript + Tailwind + shadcn/ui
- [ ] Configuration Supabase + Prisma (schéma complet BRIEF.md section 4)
- [ ] Migrations Prisma initiales
- [ ] RLS Supabase configuré et testé sur toutes les tables
- [ ] Configuration NextAuth v5 (admin uniquement)
- [ ] Configuration Resend (domaine vérifié)
- [ ] Configuration Supabase Storage + pipeline WebP sharp
- [ ] Structure des dossiers (voir STACK.md section 9)
- [ ] Variables d'environnement (.env.example committé)
- [ ] Branches Git (main / dev) + protection branche main
- [ ] Preview deployments Vercel configurés

---

## Phase 2 — Back-office admin

- [ ] Authentification admin (NextAuth v5 + rate limiting + déconnexion auto)
- [ ] Layout admin (sidebar, header, navigation)
- [ ] Module produits — CRUD complet + upload images WebP
- [ ] Module catégories — CRUD + ordre + sélection "à la une"
- [ ] Module lots pérennes — CRUD + sélection "à la une"
- [ ] Module lots de saison — CRUD + dates début/fin
- [ ] Module lots flash — CRUD + programmation mardi/jeudi
- [ ] Module commandes — liste + détail + statuts + export CSV
- [ ] Module messages contact — liste par type + badge non lus + export CSV
- [ ] Module pages vitrines — tous les contenus éditables
- [ ] Module emails — édition des 4 templates
- [ ] Module paramètres — tous les paramètres techniques
- [ ] Module redirections 301
- [ ] Module gestion des admins
- [ ] Badge notification commandes/messages non lus dans le dashboard
- [ ] Déconnexion manuelle + auto inactivité 2h

---

## Phase 3 — Site public

- [ ] Layout global (header sticky + footer)
- [ ] Page d'accueil (toutes les sections, sections conditionnelles)
- [ ] Page Notre histoire
- [ ] Page Nos produits (catégories)
- [ ] Pages produits par catégorie (avec info stock)
- [ ] Fiches produits (avec options conditionnelles + stock)
- [ ] Page Lots pérennes (avec info stock)
- [ ] Fiches lots pérennes (avec options conditionnelles + stock)
- [ ] Page Lots de saison (avec info stock)
- [ ] Fiches lots de saison
- [ ] Page / fiche Lot flash (avec timer expiration)
- [ ] Page Menu du moment (avec formulaire de contact)
- [ ] Page Suggestions des fêtes (avec formulaire de contact)
- [ ] Page Traiteur (avec formulaire de contact)
- [ ] Page Click & Collect
- [ ] Page Partenaires
- [ ] Page FAQ
- [ ] Pages légales (Mentions légales, CGV, Politique confidentialité)
- [ ] Page 404 personnalisée

---

## Phase 4 — Parcours commande

- [ ] Panier (cookie navigateur, durée paramétrable)
- [ ] Gestion rupture de stock dans le panier
- [ ] Page panier
- [ ] Formulaire de commande (avec créneaux de retrait dynamiques)
- [ ] Logique créneaux : avant 12h / après 12h
- [ ] Génération numéro commande SAB-YYYY-XXXX
- [ ] Page confirmation de commande
- [ ] Email confirmation client (template 1)
- [ ] Email notification boucherie (template 2)
- [ ] Emails formulaires contact (templates 3 et 4)
- [ ] Honeypot + rate limiting sur tous les formulaires
- [ ] Mention RGPD + case à cocher obligatoire

---

## Phase 5 — SEO & performance

- [ ] Titres de pages automatiques (pattern défini dans BRIEF.md)
- [ ] Meta descriptions
- [ ] Balises Open Graph
- [ ] Balises canonical
- [ ] sitemap.xml dynamique
- [ ] robots.txt
- [ ] Schema.org JSON-LD (accueil + fiches produit)
- [ ] Alt text automatique sur les images
- [ ] `priority` sur toutes les images hero
- [ ] Audit Lighthouse mobile > 90 sur les pages principales
- [ ] Core Web Vitals vérifiés

---

## Phase 6 — Migration données

> **Règle absolue** : le nouveau schéma dicte la migration, jamais l'inverse.
> Les données WooCommerce doivent être adaptées au modèle cible — pas le contraire.
> Tout cas ambigu est isolé dans un fichier séparé pour traitement manuel.

- [ ] Export CSV produits WooCommerce (déjà fait)
- [ ] Récupération images via FTP (`/wp-content/uploads/`)
- [ ] Analyse et nettoyage du CSV (prix, encodage, doublons, variations)
- [ ] Script d'import catégories (CSV → table `categorie` via Supabase JS)
- [ ] Script d'import produits simples (CSV → table `produit` via Supabase JS + WebP)
- [ ] Script d'import lots pérennes (catégorie "Lots" → table `lot_perenne` via Supabase JS)
- [ ] Isolation des cas ambigus (produits variables, catégorie Festivités) → fichier manuel
- [ ] Import images (téléchargement URLs WooCommerce → conversion WebP → Supabase Storage)
- [ ] Import table redirections 301 (depuis audit Excel → table `redirection`)
- [ ] Vérification de la migration (échantillon de produits, catégories, images)

---

## Phase 7 — Mise en production

- [ ] Domaine maisonsabathe.fr configuré sur Vercel
- [ ] HTTPS actif
- [ ] Redirection www → apex configurée
- [ ] Variables d'environnement production configurées dans Vercel
- [ ] Domaine email vérifié dans Resend
- [ ] Test complet du parcours commande en production
- [ ] Test envoi des 4 emails transactionnels
- [ ] Test admin (connexion, toutes les fonctionnalités)
- [ ] Uptime Robot configuré (alerte si site down)
- [ ] Google Search Console configuré
- [ ] Vercel Analytics activé
- [ ] Script backup Supabase configuré (hebdomadaire)
- [ ] Audit sécurité final (checklist STACK.md section 8)
- [ ] Audit Lighthouse final noté dans CHANGELOG.md

---

## Checklist RGPD

- [ ] Bandeau cookies — Google Analytics ne se charge pas avant consentement
- [ ] Politique de confidentialité mentionnant les données collectées et durée de conservation
- [ ] Mentions légales complètes (SIRET, hébergeur, etc.)
- [ ] Case RGPD obligatoire sur tous les formulaires
- [ ] Suppression des données personnelles possible depuis l'admin
- [ ] Durée de conservation définie et respectée

---

## Évolutions post-lancement (backlog futur)

> À prioriser selon les retours du client après mise en ligne.

- [ ] Dashboard statistiques commandes (si besoin confirmé après 6 mois)
- [ ] Notifications SMS pour les commandes (si Uptime Robot insuffisant)
- [ ] Système de recherche sur le catalogue produits
- [ ] Filtres par catégorie / type sur les pages liste
- [ ] Passage Supabase Pro si stockage images > 800 Mo
- [ ] 2FA email pour la connexion admin (sécurité renforcée)
- [ ] API webhook pour synchronisation avec un futur outil de caisse

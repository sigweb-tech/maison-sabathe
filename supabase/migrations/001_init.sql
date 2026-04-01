-- =============================================================================
-- 001_init.sql — Maison Sabathé
-- Migration initiale : création de toutes les tables
--
-- Notes :
-- - Pas de RLS activé dans cette migration (migration dédiée à venir)
-- - Soft delete (deleted_at) sur toutes les entités importantes
-- - Trigger générique set_updated_at() pour la mise à jour automatique de updated_at
-- - IDs UUID via gen_random_uuid()
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Enums
-- -----------------------------------------------------------------------------

CREATE TYPE jour_flash AS ENUM ('MARDI', 'JEUDI');

CREATE TYPE statut_commande AS ENUM ('NOUVELLE', 'CONFIRMEE', 'PRETE', 'RETIREE');

CREATE TYPE type_message AS ENUM ('TRAITEUR', 'MENU_DU_MOMENT', 'SUGGESTIONS_FETES');

-- -----------------------------------------------------------------------------
-- Trigger générique — mise à jour automatique de updated_at
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- -----------------------------------------------------------------------------
-- Table : categories
-- Référencée par produits.categorie_id
-- -----------------------------------------------------------------------------

CREATE TABLE categories (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  slug            TEXT        NOT NULL UNIQUE,
  nom             TEXT        NOT NULL,
  phrase_accroche TEXT,
  image           TEXT,
  ordre           INTEGER     NOT NULL DEFAULT 0,
  mise_en_avant   BOOLEAN     NOT NULL DEFAULT false,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at      TIMESTAMPTZ
);

CREATE TRIGGER trg_categories_updated_at
  BEFORE UPDATE ON categories
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Recherche par slug (pages publiques)
CREATE INDEX idx_categories_slug    ON categories(slug)  WHERE deleted_at IS NULL;
-- Tri et sélection des "à la une" sur l'accueil
CREATE INDEX idx_categories_ordre   ON categories(ordre) WHERE deleted_at IS NULL;

-- -----------------------------------------------------------------------------
-- Table : produits
-- Dépend de : categories
-- -----------------------------------------------------------------------------

CREATE TABLE produits (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  slug            TEXT        NOT NULL UNIQUE,
  nom             TEXT        NOT NULL,
  categorie_id    UUID        NOT NULL REFERENCES categories(id),
  phrase_accroche TEXT,
  description     TEXT,
  prix_min        NUMERIC(10, 2),
  prix_max        NUMERIC(10, 2),
  caracteristiques JSONB,      -- [{label: string, valeur: string}]
  informations    JSONB,       -- [string]
  options         JSONB,       -- [{label, sousOptions: [{label}]}]
  image           TEXT,        -- URL unique Supabase Storage — un produit = une seule image
  en_stock        BOOLEAN     NOT NULL DEFAULT true,
  ordre           INTEGER     NOT NULL DEFAULT 0,
  published       BOOLEAN     NOT NULL DEFAULT true,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at      TIMESTAMPTZ
);

CREATE TRIGGER trg_produits_updated_at
  BEFORE UPDATE ON produits
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Recherche par slug (pages publiques)
CREATE INDEX idx_produits_slug         ON produits(slug)                    WHERE deleted_at IS NULL;
-- Filtrage par catégorie (liste produits d'une catégorie)
CREATE INDEX idx_produits_categorie_id ON produits(categorie_id)            WHERE deleted_at IS NULL;
-- Filtrage published + tri ordre par catégorie (requête la plus fréquente en front)
CREATE INDEX idx_produits_cat_ordre    ON produits(categorie_id, ordre)     WHERE deleted_at IS NULL AND published = true;

-- -----------------------------------------------------------------------------
-- Table : lots_perennes
-- -----------------------------------------------------------------------------

CREATE TABLE lots_perennes (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  slug            TEXT        NOT NULL UNIQUE,
  nom             TEXT        NOT NULL,
  phrase_accroche TEXT,
  description     TEXT,
  composition     TEXT,
  prix_min        NUMERIC(10, 2),
  prix_max        NUMERIC(10, 2),
  caracteristiques JSONB,      -- [{label: string, valeur: string}]
  informations    JSONB,       -- [string]
  options         JSONB,       -- [{label, sousOptions: [{label}]}]
  images          JSONB,       -- [{url: string, legende: string}] — galerie ordonnée
  en_stock        BOOLEAN     NOT NULL DEFAULT true,
  mise_en_avant   BOOLEAN     NOT NULL DEFAULT false,
  ordre           INTEGER     NOT NULL DEFAULT 0,
  published       BOOLEAN     NOT NULL DEFAULT true,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at      TIMESTAMPTZ
);

CREATE TRIGGER trg_lots_perennes_updated_at
  BEFORE UPDATE ON lots_perennes
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE INDEX idx_lots_perennes_slug          ON lots_perennes(slug)                    WHERE deleted_at IS NULL;
-- Sélection des lots "à la une" sur l'accueil (max 3)
CREATE INDEX idx_lots_perennes_mise_en_avant ON lots_perennes(mise_en_avant, ordre)    WHERE deleted_at IS NULL AND published = true;
CREATE INDEX idx_lots_perennes_ordre         ON lots_perennes(ordre)                   WHERE deleted_at IS NULL AND published = true;

-- -----------------------------------------------------------------------------
-- Table : lots_saison
-- -----------------------------------------------------------------------------

CREATE TABLE lots_saison (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  slug            TEXT        NOT NULL UNIQUE,
  nom             TEXT        NOT NULL,
  phrase_accroche TEXT,
  description     TEXT,
  composition     TEXT,
  prix_min        NUMERIC(10, 2),
  prix_max        NUMERIC(10, 2),
  caracteristiques JSONB,
  informations    JSONB,
  options         JSONB,
  images          JSONB,       -- [{url: string, legende: string}]
  en_stock        BOOLEAN     NOT NULL DEFAULT true,
  date_debut      DATE,
  date_fin        DATE,
  published       BOOLEAN     NOT NULL DEFAULT true,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at      TIMESTAMPTZ
);

CREATE TRIGGER trg_lots_saison_updated_at
  BEFORE UPDATE ON lots_saison
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE INDEX idx_lots_saison_slug      ON lots_saison(slug)              WHERE deleted_at IS NULL;
-- Filtrage par période de validité (affichage conditionnel)
CREATE INDEX idx_lots_saison_dates     ON lots_saison(date_debut, date_fin) WHERE deleted_at IS NULL AND published = true;

-- -----------------------------------------------------------------------------
-- Table : lots_flash
-- Règle métier : un seul lot actif à la fois par jour (MARDI/JEUDI)
-- Activation auto via date_publication / date_expiration
-- -----------------------------------------------------------------------------

CREATE TABLE lots_flash (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  slug             TEXT        NOT NULL UNIQUE,
  nom              TEXT        NOT NULL,
  phrase_accroche  TEXT,
  description      TEXT,
  prix_min         NUMERIC(10, 2),
  prix_max         NUMERIC(10, 2),
  caracteristiques JSONB,
  informations     JSONB,
  options          JSONB,
  images           JSONB,       -- [{url: string, legende: string}]
  en_stock         BOOLEAN     NOT NULL DEFAULT true,
  date_publication TIMESTAMPTZ NOT NULL,
  date_expiration  TIMESTAMPTZ NOT NULL,
  jour_semaine     jour_flash  NOT NULL,
  published        BOOLEAN     NOT NULL DEFAULT true,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at       TIMESTAMPTZ,

  CONSTRAINT chk_lots_flash_dates CHECK (date_expiration > date_publication)
);

CREATE TRIGGER trg_lots_flash_updated_at
  BEFORE UPDATE ON lots_flash
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE INDEX idx_lots_flash_slug        ON lots_flash(slug)                           WHERE deleted_at IS NULL;
-- Recherche du lot actif par jour (requête principale front)
CREATE INDEX idx_lots_flash_actif       ON lots_flash(jour_semaine, date_publication, date_expiration)
  WHERE deleted_at IS NULL AND published = true AND en_stock = true;

-- -----------------------------------------------------------------------------
-- Table : commandes
-- Format numéro : SAB-YYYY-XXXX (généré applicativement)
-- -----------------------------------------------------------------------------

CREATE TABLE commandes (
  id            UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
  numero        TEXT            NOT NULL UNIQUE,
  statut        statut_commande NOT NULL DEFAULT 'NOUVELLE',
  produits      JSONB           NOT NULL, -- snapshot des produits commandés
  sous_total    NUMERIC(10, 2)  NOT NULL,
  total         NUMERIC(10, 2)  NOT NULL,
  nom           TEXT            NOT NULL,
  prenom        TEXT            NOT NULL,
  ville         TEXT            NOT NULL,
  telephone     TEXT            NOT NULL,
  email         TEXT            NOT NULL,
  commentaire   TEXT,
  date_retrait  DATE            NOT NULL,
  heure_retrait TEXT            NOT NULL,
  created_at    TIMESTAMPTZ     NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ     NOT NULL DEFAULT now(),
  deleted_at    TIMESTAMPTZ
);

CREATE TRIGGER trg_commandes_updated_at
  BEFORE UPDATE ON commandes
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Recherche par numéro (admin, email confirmation)
CREATE INDEX idx_commandes_numero       ON commandes(numero);
-- Filtres admin : par statut, par date de retrait, par date de création
CREATE INDEX idx_commandes_statut       ON commandes(statut)        WHERE deleted_at IS NULL;
CREATE INDEX idx_commandes_date_retrait ON commandes(date_retrait)  WHERE deleted_at IS NULL;
CREATE INDEX idx_commandes_created_at   ON commandes(created_at DESC) WHERE deleted_at IS NULL;
-- Recherche par email client (RGPD — suppression sur demande)
CREATE INDEX idx_commandes_email        ON commandes(email)         WHERE deleted_at IS NULL;

-- -----------------------------------------------------------------------------
-- Table : messages_contact
-- Types : TRAITEUR, MENU_DU_MOMENT, SUGGESTIONS_FETES
-- -----------------------------------------------------------------------------

CREATE TABLE messages_contact (
  id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  type        type_message NOT NULL,
  nom         TEXT         NOT NULL,
  prenom      TEXT         NOT NULL,
  ville       TEXT         NOT NULL,
  telephone   TEXT         NOT NULL,
  email       TEXT         NOT NULL,
  commentaire TEXT,
  lu          BOOLEAN      NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
  deleted_at  TIMESTAMPTZ
);

CREATE TRIGGER trg_messages_contact_updated_at
  BEFORE UPDATE ON messages_contact
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Filtres admin : par type, non lus (badge notification)
CREATE INDEX idx_messages_contact_type       ON messages_contact(type)             WHERE deleted_at IS NULL;
CREATE INDEX idx_messages_contact_non_lus    ON messages_contact(lu)               WHERE deleted_at IS NULL AND lu = false;
CREATE INDEX idx_messages_contact_created_at ON messages_contact(created_at DESC)  WHERE deleted_at IS NULL;

-- -----------------------------------------------------------------------------
-- Table : produits_traiteur
-- Blocs indépendants affichés sur la page traiteur (image + titre + prix libre)
-- -----------------------------------------------------------------------------

CREATE TABLE produits_traiteur (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  image      TEXT,
  titre      TEXT        NOT NULL,
  prix       TEXT,        -- texte libre, ex: "28€/kg"
  ordre      INTEGER     NOT NULL DEFAULT 0,
  published  BOOLEAN     NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

CREATE TRIGGER trg_produits_traiteur_updated_at
  BEFORE UPDATE ON produits_traiteur
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE INDEX idx_produits_traiteur_ordre ON produits_traiteur(ordre) WHERE deleted_at IS NULL AND published = true;

-- -----------------------------------------------------------------------------
-- Table : menus_du_moment
-- Règle métier : une seule entrée published = true à la fois
-- Si aucune entrée active : section masquée + page en 404
-- -----------------------------------------------------------------------------

CREATE TABLE menus_du_moment (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  titre        TEXT        NOT NULL,
  accroche     TEXT,
  contenu      TEXT,        -- contenu riche HTML (éditeur)
  images       JSONB,       -- [{url: string, legende: string}]
  confirmation TEXT,        -- texte affiché post-formulaire
  published    BOOLEAN     NOT NULL DEFAULT false,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at   TIMESTAMPTZ
);

CREATE TRIGGER trg_menus_du_moment_updated_at
  BEFORE UPDATE ON menus_du_moment
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE INDEX idx_menus_du_moment_published ON menus_du_moment(published) WHERE deleted_at IS NULL;

-- -----------------------------------------------------------------------------
-- Table : suggestions_fetes
-- Règle métier : une seule entrée published = true à la fois
-- -----------------------------------------------------------------------------

CREATE TABLE suggestions_fetes (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  titre        TEXT        NOT NULL,
  accroche     TEXT,
  contenu      TEXT,        -- contenu riche HTML (éditeur)
  images       JSONB,       -- [{url: string, legende: string}]
  confirmation TEXT,
  published    BOOLEAN     NOT NULL DEFAULT false,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at   TIMESTAMPTZ
);

CREATE TRIGGER trg_suggestions_fetes_updated_at
  BEFORE UPDATE ON suggestions_fetes
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE INDEX idx_suggestions_fetes_published ON suggestions_fetes(published) WHERE deleted_at IS NULL;

-- -----------------------------------------------------------------------------
-- Table : partenaires
-- -----------------------------------------------------------------------------

CREATE TABLE partenaires (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  nom         TEXT        NOT NULL,
  description TEXT,
  image       TEXT,
  lien        TEXT,
  ordre       INTEGER     NOT NULL DEFAULT 0,
  published   BOOLEAN     NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at  TIMESTAMPTZ
);

CREATE TRIGGER trg_partenaires_updated_at
  BEFORE UPDATE ON partenaires
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE INDEX idx_partenaires_ordre ON partenaires(ordre) WHERE deleted_at IS NULL AND published = true;

-- -----------------------------------------------------------------------------
-- Table : faq_items
-- -----------------------------------------------------------------------------

CREATE TABLE faq_items (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  question   TEXT        NOT NULL,
  reponse    TEXT        NOT NULL,
  ordre      INTEGER     NOT NULL DEFAULT 0,
  published  BOOLEAN     NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

CREATE TRIGGER trg_faq_items_updated_at
  BEFORE UPDATE ON faq_items
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE INDEX idx_faq_items_ordre ON faq_items(ordre) WHERE deleted_at IS NULL AND published = true;

-- -----------------------------------------------------------------------------
-- Table : redirections
-- Redirections 301 — pas de soft delete (suppression physique acceptable)
-- -----------------------------------------------------------------------------

CREATE TABLE redirections (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  ancienne_url TEXT        NOT NULL UNIQUE,
  nouvelle_url TEXT        NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Lookup rapide sur ancienne_url (middleware Next.js à chaque requête)
CREATE INDEX idx_redirections_ancienne_url ON redirections(ancienne_url);

-- -----------------------------------------------------------------------------
-- Table : admin_users
-- Profil complémentaire des administrateurs, lié à Supabase Auth (auth.users).
-- L'authentification (email + mot de passe) est entièrement gérée par Supabase Auth.
-- Cette table stocke uniquement les métadonnées applicatives : nom affiché, statut
-- actif, dernière connexion.
-- Pas de deleted_at (la désactivation passe par actif = false + suppression dans Auth)
-- -----------------------------------------------------------------------------

CREATE TABLE admin_users (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID        NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  nom          TEXT,
  actif        BOOLEAN     NOT NULL DEFAULT true,
  last_login   TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_admin_users_updated_at
  BEFORE UPDATE ON admin_users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Lookup par auth_user_id (résolution profil depuis la session Supabase Auth)
CREATE INDEX idx_admin_users_auth_user_id ON admin_users(auth_user_id);

-- -----------------------------------------------------------------------------
-- Table : parametres
-- Clé/valeur pour tous les paramètres du site administrables
-- Pas de created_at (cohérent avec types/database.ts)
-- Pas de deleted_at (on ne supprime pas une clé de config, on la met à jour)
-- -----------------------------------------------------------------------------

CREATE TABLE parametres (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  cle        TEXT        NOT NULL UNIQUE,
  valeur     TEXT        NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_parametres_updated_at
  BEFORE UPDATE ON parametres
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Lookup par clé (usage permanent côté front et admin)
CREATE INDEX idx_parametres_cle ON parametres(cle);

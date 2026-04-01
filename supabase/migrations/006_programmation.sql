-- =============================================================================
-- 006_programmation.sql
-- Séparation contenu / programmation pour les lots flash,
-- menu du moment et suggestions des fêtes.
--
-- Changements :
-- 1. lots_flash : date_publication, date_expiration, jour_semaine deviennent
--    nullables. Elles restent dans la table comme "pont FO" — mises à jour
--    automatiquement par les Server Actions de programmation.
-- 2. Nouvelle table `programmation` : gère les créneaux de diffusion.
--    Extensible à menu-moment et suggestions-fetes sans nouveau schéma.
-- =============================================================================

-- 1. Rendre les colonnes de planification nullables sur lots_flash
ALTER TABLE lots_flash
  ALTER COLUMN date_publication DROP NOT NULL,
  ALTER COLUMN date_expiration  DROP NOT NULL,
  ALTER COLUMN jour_semaine     DROP NOT NULL;

-- 2. Créer la table programmation
CREATE TABLE programmation (
  id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),

  -- 'lot-flash' pour l'instant ; 'menu-moment' et 'suggestions-fetes' à venir
  type          TEXT        NOT NULL
                CHECK (type IN ('lot-flash', 'menu-moment', 'suggestions-fetes')),

  -- Référence au lot flash — NULL pour les types futurs (contenu inline éventuel)
  lot_flash_id  UUID        NULL
                REFERENCES lots_flash(id) ON DELETE SET NULL,

  date_debut    TIMESTAMPTZ NOT NULL,
  date_fin      TIMESTAMPTZ NOT NULL,
  published     BOOLEAN     NOT NULL DEFAULT true,

  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at    TIMESTAMPTZ NULL,

  CONSTRAINT programmation_fin_apres_debut CHECK (date_fin > date_debut)
);

-- Index pour les requêtes de disponibilité (FO + admin)
CREATE INDEX programmation_type_dates_idx
  ON programmation (type, date_debut, date_fin)
  WHERE deleted_at IS NULL;

-- Trigger updated_at (utilise la fonction set_updated_at définie dans 001_init.sql)
CREATE TRIGGER set_updated_at_programmation
  BEFORE UPDATE ON programmation
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

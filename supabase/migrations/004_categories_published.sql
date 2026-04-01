-- =============================================================================
-- 004_categories_published.sql
-- Ajout du champ published à la table categories.
--
-- La table categories était la seule à ne pas avoir ce champ,
-- créant une incohérence avec le reste du schéma et le front.
--
-- Backfill : DEFAULT true couvre toutes les lignes existantes.
-- =============================================================================

ALTER TABLE categories
  ADD COLUMN published BOOLEAN NOT NULL DEFAULT true;

-- Index pour le filtrage published sur les pages publiques
CREATE INDEX idx_categories_published_ordre
  ON categories(ordre)
  WHERE deleted_at IS NULL AND published = true;

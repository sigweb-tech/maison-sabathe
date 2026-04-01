-- =============================================================================
-- 002_produits_type_prix.sql — Maison Sabathé
-- Ajout de la colonne type_prix sur la table produits
--
-- Valeurs possibles : 'fixe' | 'a_partir_de' | 'fourchette'
-- Défaut : 'fixe' (rétrocompatible avec les lignes existantes)
-- =============================================================================

ALTER TABLE produits
  ADD COLUMN type_prix TEXT NOT NULL DEFAULT 'fixe'
    CONSTRAINT chk_produits_type_prix CHECK (type_prix IN ('fixe', 'a_partir_de', 'fourchette'));

COMMENT ON COLUMN produits.type_prix IS
  'Mode d''affichage du prix : fixe (prix_min seul), a_partir_de (prix_min seul), fourchette (prix_min + prix_max)';

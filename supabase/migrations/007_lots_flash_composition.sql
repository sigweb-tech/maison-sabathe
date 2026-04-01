-- Migration 007 : ajout du champ composition sur lots_flash
-- Aligne lots_flash sur lots_perennes / lots_saison (même structure de contenu)
-- La planification reste gérée via la table programmation (migration 006)

ALTER TABLE lots_flash
  ADD COLUMN composition TEXT;

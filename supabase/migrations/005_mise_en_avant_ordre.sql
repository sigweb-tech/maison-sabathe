-- =============================================================================
-- 005_mise_en_avant_ordre.sql
-- Ajout de la colonne mise_en_avant_ordre sur categories et lots_perennes.
--
-- Permet de définir l'ordre d'affichage des blocs "à la une" sur la page
-- d'accueil indépendamment de l'ordre du catalogue.
--
-- Valeurs : 1, 2 ou 3 pour les items mis en avant, NULL sinon.
-- =============================================================================

ALTER TABLE categories
  ADD COLUMN mise_en_avant_ordre SMALLINT;

ALTER TABLE lots_perennes
  ADD COLUMN mise_en_avant_ordre SMALLINT;

-- Initialisation : les items déjà mis en avant reçoivent un ordre arbitraire
-- basé sur leur ordre catalogue existant, pour ne pas casser l'existant.
WITH ranked AS (
  SELECT id,
         ROW_NUMBER() OVER (ORDER BY ordre ASC, id ASC) AS rn
  FROM categories
  WHERE mise_en_avant = true
    AND deleted_at IS NULL
)
UPDATE categories
SET mise_en_avant_ordre = ranked.rn
FROM ranked
WHERE categories.id = ranked.id;

WITH ranked AS (
  SELECT id,
         ROW_NUMBER() OVER (ORDER BY ordre ASC, id ASC) AS rn
  FROM lots_perennes
  WHERE mise_en_avant = true
    AND deleted_at IS NULL
)
UPDATE lots_perennes
SET mise_en_avant_ordre = ranked.rn
FROM ranked
WHERE lots_perennes.id = ranked.id;

-- Migration 010 : ajout de la colonne ordre sur lots_saison
ALTER TABLE lots_saison ADD COLUMN ordre INTEGER NOT NULL DEFAULT 0;

-- Initialiser l'ordre existant basé sur la date de création
WITH ranked AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY created_at ASC) AS rn
  FROM lots_saison
  WHERE deleted_at IS NULL
)
UPDATE lots_saison SET ordre = ranked.rn
FROM ranked WHERE lots_saison.id = ranked.id;

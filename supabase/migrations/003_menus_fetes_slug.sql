-- =============================================================================
-- 003_menus_fetes_slug.sql — Maison Sabathé
-- Ajout de la colonne slug sur menus_du_moment et suggestions_fetes
--
-- Requis pour les routes publiques dynamiques :
--   /menu-du-moment/[slug]
--   /suggestions-fetes/[slug]
-- =============================================================================

-- menus_du_moment
ALTER TABLE menus_du_moment
  ADD COLUMN slug TEXT NOT NULL DEFAULT ''
    CONSTRAINT uq_menus_du_moment_slug UNIQUE;

COMMENT ON COLUMN menus_du_moment.slug IS
  'Identifiant URL unique — utilisé pour la route publique /menu-du-moment/[slug]';

CREATE INDEX idx_menus_du_moment_slug ON menus_du_moment(slug) WHERE deleted_at IS NULL;

-- suggestions_fetes
ALTER TABLE suggestions_fetes
  ADD COLUMN slug TEXT NOT NULL DEFAULT ''
    CONSTRAINT uq_suggestions_fetes_slug UNIQUE;

COMMENT ON COLUMN suggestions_fetes.slug IS
  'Identifiant URL unique — utilisé pour la route publique /suggestions-fetes/[slug]';

CREATE INDEX idx_suggestions_fetes_slug ON suggestions_fetes(slug) WHERE deleted_at IS NULL;

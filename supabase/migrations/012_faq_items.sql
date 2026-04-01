-- =============================================================================
-- 012_faq_items.sql — Maison Sabathé
-- Création de la table faq_items
--
-- Notes :
-- - Soft delete via deleted_at
-- - Tri manuel via le champ ordre
-- - reponse stocké en HTML (généré par le RichTextEditor Tiptap)
-- - RLS désactivé (accès contrôlé par middleware + service role côté admin)
-- =============================================================================

CREATE TABLE IF NOT EXISTS faq_items (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  question    TEXT        NOT NULL,
  reponse     TEXT        NOT NULL DEFAULT '',
  published   BOOLEAN     NOT NULL DEFAULT false,
  ordre       INTEGER     NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at  TIMESTAMPTZ
);

-- Mise à jour automatique de updated_at
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_faq_items_updated_at') THEN
    CREATE TRIGGER trg_faq_items_updated_at
      BEFORE UPDATE ON faq_items
      FOR EACH ROW EXECUTE FUNCTION set_updated_at();
  END IF;
END $$;

-- Index pour la page publique (published + ordre)
CREATE INDEX IF NOT EXISTS idx_faq_items_public ON faq_items(ordre) WHERE published = true AND deleted_at IS NULL;

-- RLS désactivé (cohérent avec les autres tables du projet)
ALTER TABLE faq_items DISABLE ROW LEVEL SECURITY;

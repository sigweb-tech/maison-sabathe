-- =============================================================================
-- rls.sql — Maison Sabathé
-- Row Level Security : activation et policies pour toutes les tables
--
-- Prérequis : supabase/migrations/001_init.sql appliqué.
-- Application : coller dans l'éditeur SQL Supabase Studio, ou via la CLI :
--   psql "$DATABASE_URL" -f supabase/rls.sql
--
-- Convention de nommage des policies : {table}_{rôle}_{opération}
-- =============================================================================

-- =============================================================================
-- Fonction helper : is_admin()
--
-- Retourne true si l'utilisateur courant (auth.uid()) possède un profil dans
-- admin_users avec actif = true.
--
-- SECURITY DEFINER : s'exécute avec les droits du propriétaire de la fonction
-- (contourne le RLS sur admin_users), ce qui évite la récursion circulaire
-- quand cette fonction est appelée depuis une policy sur admin_users elle-même.
--
-- STABLE + SET search_path : bonnes pratiques Supabase pour les fonctions RLS.
-- =============================================================================

CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM   admin_users
    WHERE  auth_user_id = auth.uid()
      AND  actif = true
  );
$$;

-- =============================================================================
-- Activation du RLS sur toutes les tables
-- =============================================================================

ALTER TABLE categories        ENABLE ROW LEVEL SECURITY;
ALTER TABLE produits          ENABLE ROW LEVEL SECURITY;
ALTER TABLE lots_perennes     ENABLE ROW LEVEL SECURITY;
ALTER TABLE lots_saison       ENABLE ROW LEVEL SECURITY;
ALTER TABLE lots_flash        ENABLE ROW LEVEL SECURITY;
ALTER TABLE produits_traiteur ENABLE ROW LEVEL SECURITY;
ALTER TABLE menus_du_moment   ENABLE ROW LEVEL SECURITY;
ALTER TABLE suggestions_fetes ENABLE ROW LEVEL SECURITY;
ALTER TABLE partenaires       ENABLE ROW LEVEL SECURITY;
ALTER TABLE faq_items         ENABLE ROW LEVEL SECURITY;
ALTER TABLE parametres        ENABLE ROW LEVEL SECURITY;
ALTER TABLE redirections      ENABLE ROW LEVEL SECURITY;
ALTER TABLE commandes         ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages_contact  ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users       ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- GROUPE 1 — Catalogue & contenus (lecture publique filtrée)
--
-- Tables : categories, produits, lots_perennes, lots_saison, lots_flash,
--          produits_traiteur, menus_du_moment, suggestions_fetes,
--          partenaires, faq_items
--
-- Accès public (anon + authenticated) :
--   SELECT uniquement, limité aux lignes published = true ET deleted_at IS NULL
--   (categories n'a pas de champ published — filtre sur deleted_at seul)
--
-- Accès admin (authenticated, is_admin() = true) :
--   SELECT toutes lignes (y compris brouillons et soft-deleted)
--   INSERT, UPDATE, DELETE sans restriction supplémentaire
-- =============================================================================

-- -----------------------------------------------------------------------------
-- categories — pas de champ published, filtre public sur deleted_at uniquement
-- -----------------------------------------------------------------------------

CREATE POLICY "categories_public_select"  ON categories
  FOR SELECT TO anon, authenticated
  USING (deleted_at IS NULL);

CREATE POLICY "categories_admin_select"   ON categories
  FOR SELECT TO authenticated
  USING (is_admin());

CREATE POLICY "categories_admin_insert"   ON categories
  FOR INSERT TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "categories_admin_update"   ON categories
  FOR UPDATE TO authenticated
  USING  (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "categories_admin_delete"   ON categories
  FOR DELETE TO authenticated
  USING (is_admin());

-- -----------------------------------------------------------------------------
-- produits
-- -----------------------------------------------------------------------------

CREATE POLICY "produits_public_select"    ON produits
  FOR SELECT TO anon, authenticated
  USING (published = true AND deleted_at IS NULL);

CREATE POLICY "produits_admin_select"     ON produits
  FOR SELECT TO authenticated
  USING (is_admin());

CREATE POLICY "produits_admin_insert"     ON produits
  FOR INSERT TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "produits_admin_update"     ON produits
  FOR UPDATE TO authenticated
  USING  (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "produits_admin_delete"     ON produits
  FOR DELETE TO authenticated
  USING (is_admin());

-- -----------------------------------------------------------------------------
-- lots_perennes
-- -----------------------------------------------------------------------------

CREATE POLICY "lots_perennes_public_select"   ON lots_perennes
  FOR SELECT TO anon, authenticated
  USING (published = true AND deleted_at IS NULL);

CREATE POLICY "lots_perennes_admin_select"    ON lots_perennes
  FOR SELECT TO authenticated
  USING (is_admin());

CREATE POLICY "lots_perennes_admin_insert"    ON lots_perennes
  FOR INSERT TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "lots_perennes_admin_update"    ON lots_perennes
  FOR UPDATE TO authenticated
  USING  (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "lots_perennes_admin_delete"    ON lots_perennes
  FOR DELETE TO authenticated
  USING (is_admin());

-- -----------------------------------------------------------------------------
-- lots_saison
-- -----------------------------------------------------------------------------

CREATE POLICY "lots_saison_public_select"     ON lots_saison
  FOR SELECT TO anon, authenticated
  USING (published = true AND deleted_at IS NULL);

CREATE POLICY "lots_saison_admin_select"      ON lots_saison
  FOR SELECT TO authenticated
  USING (is_admin());

CREATE POLICY "lots_saison_admin_insert"      ON lots_saison
  FOR INSERT TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "lots_saison_admin_update"      ON lots_saison
  FOR UPDATE TO authenticated
  USING  (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "lots_saison_admin_delete"      ON lots_saison
  FOR DELETE TO authenticated
  USING (is_admin());

-- -----------------------------------------------------------------------------
-- lots_flash
-- -----------------------------------------------------------------------------

CREATE POLICY "lots_flash_public_select"      ON lots_flash
  FOR SELECT TO anon, authenticated
  USING (published = true AND deleted_at IS NULL);

CREATE POLICY "lots_flash_admin_select"       ON lots_flash
  FOR SELECT TO authenticated
  USING (is_admin());

CREATE POLICY "lots_flash_admin_insert"       ON lots_flash
  FOR INSERT TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "lots_flash_admin_update"       ON lots_flash
  FOR UPDATE TO authenticated
  USING  (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "lots_flash_admin_delete"       ON lots_flash
  FOR DELETE TO authenticated
  USING (is_admin());

-- -----------------------------------------------------------------------------
-- produits_traiteur
-- -----------------------------------------------------------------------------

CREATE POLICY "produits_traiteur_public_select"   ON produits_traiteur
  FOR SELECT TO anon, authenticated
  USING (published = true AND deleted_at IS NULL);

CREATE POLICY "produits_traiteur_admin_select"    ON produits_traiteur
  FOR SELECT TO authenticated
  USING (is_admin());

CREATE POLICY "produits_traiteur_admin_insert"    ON produits_traiteur
  FOR INSERT TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "produits_traiteur_admin_update"    ON produits_traiteur
  FOR UPDATE TO authenticated
  USING  (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "produits_traiteur_admin_delete"    ON produits_traiteur
  FOR DELETE TO authenticated
  USING (is_admin());

-- -----------------------------------------------------------------------------
-- menus_du_moment
-- -----------------------------------------------------------------------------

CREATE POLICY "menus_du_moment_public_select"     ON menus_du_moment
  FOR SELECT TO anon, authenticated
  USING (published = true AND deleted_at IS NULL);

CREATE POLICY "menus_du_moment_admin_select"      ON menus_du_moment
  FOR SELECT TO authenticated
  USING (is_admin());

CREATE POLICY "menus_du_moment_admin_insert"      ON menus_du_moment
  FOR INSERT TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "menus_du_moment_admin_update"      ON menus_du_moment
  FOR UPDATE TO authenticated
  USING  (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "menus_du_moment_admin_delete"      ON menus_du_moment
  FOR DELETE TO authenticated
  USING (is_admin());

-- -----------------------------------------------------------------------------
-- suggestions_fetes
-- -----------------------------------------------------------------------------

CREATE POLICY "suggestions_fetes_public_select"   ON suggestions_fetes
  FOR SELECT TO anon, authenticated
  USING (published = true AND deleted_at IS NULL);

CREATE POLICY "suggestions_fetes_admin_select"    ON suggestions_fetes
  FOR SELECT TO authenticated
  USING (is_admin());

CREATE POLICY "suggestions_fetes_admin_insert"    ON suggestions_fetes
  FOR INSERT TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "suggestions_fetes_admin_update"    ON suggestions_fetes
  FOR UPDATE TO authenticated
  USING  (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "suggestions_fetes_admin_delete"    ON suggestions_fetes
  FOR DELETE TO authenticated
  USING (is_admin());

-- -----------------------------------------------------------------------------
-- partenaires
-- -----------------------------------------------------------------------------

CREATE POLICY "partenaires_public_select"         ON partenaires
  FOR SELECT TO anon, authenticated
  USING (published = true AND deleted_at IS NULL);

CREATE POLICY "partenaires_admin_select"          ON partenaires
  FOR SELECT TO authenticated
  USING (is_admin());

CREATE POLICY "partenaires_admin_insert"          ON partenaires
  FOR INSERT TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "partenaires_admin_update"          ON partenaires
  FOR UPDATE TO authenticated
  USING  (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "partenaires_admin_delete"          ON partenaires
  FOR DELETE TO authenticated
  USING (is_admin());

-- -----------------------------------------------------------------------------
-- faq_items
-- -----------------------------------------------------------------------------

CREATE POLICY "faq_items_public_select"           ON faq_items
  FOR SELECT TO anon, authenticated
  USING (published = true AND deleted_at IS NULL);

CREATE POLICY "faq_items_admin_select"            ON faq_items
  FOR SELECT TO authenticated
  USING (is_admin());

CREATE POLICY "faq_items_admin_insert"            ON faq_items
  FOR INSERT TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "faq_items_admin_update"            ON faq_items
  FOR UPDATE TO authenticated
  USING  (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "faq_items_admin_delete"            ON faq_items
  FOR DELETE TO authenticated
  USING (is_admin());

-- =============================================================================
-- GROUPE 2 — Configuration du site
--
-- Tables : parametres, redirections
--
-- parametres : table de paramètres publics du site (textes, images, horaires,
--   URLs, etc.). Elle ne doit contenir aucune donnée sensible ni de back-office.
--   Si des paramètres privés s'avèrent nécessaires à l'avenir, ils feront
--   l'objet d'une table dédiée avec policies restrictives.
--   → Lecture publique totale (anon + authenticated).
--   → Écriture réservée à l'admin.
--
-- redirections : le middleware Next.js résout les 301 à chaque requête en lisant
--   cette table via la clé anon. SELECT public autorisé sur toutes les lignes.
--   L'écriture reste réservée à l'admin.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- parametres — réglages publics du site (lecture libre, écriture admin uniquement)
-- -----------------------------------------------------------------------------

CREATE POLICY "parametres_public_select"          ON parametres
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "parametres_admin_insert"           ON parametres
  FOR INSERT TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "parametres_admin_update"           ON parametres
  FOR UPDATE TO authenticated
  USING  (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "parametres_admin_delete"           ON parametres
  FOR DELETE TO authenticated
  USING (is_admin());

-- -----------------------------------------------------------------------------
-- redirections — pas de published, pas de deleted_at
-- -----------------------------------------------------------------------------

CREATE POLICY "redirections_public_select"        ON redirections
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "redirections_admin_insert"         ON redirections
  FOR INSERT TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "redirections_admin_update"         ON redirections
  FOR UPDATE TO authenticated
  USING  (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "redirections_admin_delete"         ON redirections
  FOR DELETE TO authenticated
  USING (is_admin());

-- =============================================================================
-- GROUPE 3 — Données soumises par le public (write-only côté visiteur)
--
-- Tables : commandes, messages_contact
--
-- Le public (anon + authenticated) peut créer des enregistrements — nécessaire
-- pour le formulaire de commande click & collect et les formulaires de contact.
-- En revanche, il ne peut ni lire, ni modifier, ni supprimer ces données.
-- L'admin a un accès complet (lecture, modification du statut, soft delete).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- commandes
-- -----------------------------------------------------------------------------

-- Le visiteur peut soumettre une commande (pas de compte requis)
CREATE POLICY "commandes_public_insert"           ON commandes
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);

-- L'admin voit toutes les commandes (y compris soft-deleted pour l'historique)
CREATE POLICY "commandes_admin_select"            ON commandes
  FOR SELECT TO authenticated
  USING (is_admin());

-- L'admin peut changer le statut et effectuer un soft delete (deleted_at = now())
-- Pas de DELETE physique : la suppression définitive se fait via service_role si nécessaire (RGPD sur demande)
CREATE POLICY "commandes_admin_update"            ON commandes
  FOR UPDATE TO authenticated
  USING  (is_admin())
  WITH CHECK (is_admin());

-- -----------------------------------------------------------------------------
-- messages_contact
-- -----------------------------------------------------------------------------

-- Le visiteur peut soumettre un message de contact (traiteur / menu / fêtes)
CREATE POLICY "messages_contact_public_insert"    ON messages_contact
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);

-- L'admin voit tous les messages, y compris les non lus
CREATE POLICY "messages_contact_admin_select"     ON messages_contact
  FOR SELECT TO authenticated
  USING (is_admin());

-- L'admin peut marquer un message comme lu (lu = true) ou effectuer un soft delete (deleted_at = now())
-- Pas de DELETE physique : la suppression définitive se fait via service_role si nécessaire (RGPD sur demande)
CREATE POLICY "messages_contact_admin_update"     ON messages_contact
  FOR UPDATE TO authenticated
  USING  (is_admin())
  WITH CHECK (is_admin());

-- =============================================================================
-- GROUPE 4 — Gestion des administrateurs (accès restreint)
--
-- Table : admin_users
--
-- Aucun accès public. L'admin peut lire et modifier tous les profils (gestion
-- des comptes depuis le back-office). La fonction is_admin() étant SECURITY
-- DEFINER, son appel depuis les policies de cette table ne produit pas de
-- récursion : elle s'exécute directement en tant que postgres, sans passer
-- par le RLS de admin_users.
-- =============================================================================

CREATE POLICY "admin_users_admin_select"          ON admin_users
  FOR SELECT TO authenticated
  USING (is_admin());

CREATE POLICY "admin_users_admin_insert"          ON admin_users
  FOR INSERT TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "admin_users_admin_update"          ON admin_users
  FOR UPDATE TO authenticated
  USING  (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "admin_users_admin_delete"          ON admin_users
  FOR DELETE TO authenticated
  USING (is_admin());

-- Migration 008 : réparation du trigger sur la table programmation
-- Contexte : migration 006 utilisait moddatetime() (extension non disponible par défaut).
-- Ce script corrige le trigger si la table existe déjà sans trigger fonctionnel.

-- Recrée le trigger en utilisant set_updated_at() (définie dans 001_init.sql)
DROP TRIGGER IF EXISTS set_updated_at_programmation ON programmation;

CREATE TRIGGER set_updated_at_programmation
  BEFORE UPDATE ON programmation
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Migration 009 : désactivation de RLS sur la table programmation
-- Contexte : le projet n'utilise pas RLS (sécurité gérée au niveau applicatif
-- via Supabase Auth + vérification du rôle admin côté serveur).
-- Cohérent avec les autres tables du projet (001_init.sql).

ALTER TABLE programmation DISABLE ROW LEVEL SECURITY;

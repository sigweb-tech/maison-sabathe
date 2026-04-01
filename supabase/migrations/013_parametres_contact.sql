-- =============================================================================
-- 013_parametres_contact.sql — Maison Sabathé
-- Initialisation des paramètres de contact / "Nous trouver" du footer
-- =============================================================================

INSERT INTO parametres (cle, valeur) VALUES
  ('contact_adresse',   '35 chemin Jouan de l''homme, 32600 Ségoufielle'),
  ('contact_telephone', '05 62 07 34 85'),
  ('contact_email',     'boucherie.sabathe@gmail.com'),
  ('contact_horaires',  'Mar–Ven : 8h–12h30 / 15h–19h' || chr(10) || 'Samedi : 8h–13h' || chr(10) || 'Fermé dim. & lun.')
ON CONFLICT (cle) DO NOTHING;

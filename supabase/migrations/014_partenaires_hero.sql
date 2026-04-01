-- Migration 014 : seed de la clé partenaires_hero_image dans la table parametres

INSERT INTO parametres (cle, valeur)
VALUES ('partenaires_hero_image', '')
ON CONFLICT (cle) DO NOTHING;

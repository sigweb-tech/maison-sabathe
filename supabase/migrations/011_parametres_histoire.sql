-- Migration 011 : valeurs par défaut pour la section Notre histoire

INSERT INTO parametres (cle, valeur) VALUES
  ('histoire_hero_image',           ''),
  ('histoire_titre',                'Un savoir-faire transmis de père en fils.'),
  ('histoire_accroche',             'La Maison Sabathé, c''est l''histoire d''une famille de bouchers installée à Ségoufielle depuis plusieurs générations.'),
  ('histoire_texte',                E'Tout a commencé avec une conviction simple : bien faire son métier, choisir des bêtes élevées avec soin, et proposer une viande de qualité à ceux qui nous font confiance.\n\nAujourd''hui, Père et Fils travaillent ensemble dans la continuité de cette tradition. Chaque pièce est découpée sur place, chaque lot est préparé à la main. Rien n''est laissé au hasard.\n\nNous sélectionnons nos éleveurs locaux avec soin, en favorisant des pratiques respectueuses des animaux et des territoires. Ce lien direct avec nos fournisseurs, nous en sommes fiers — et nos clients aussi.\n\nLa boucherie, c''est avant tout un métier de contact. Venir chez nous, c''est être accueilli, conseillé, et repartir avec le bon morceau pour la bonne occasion.'),
  ('histoire_image',                ''),
  ('histoire_accroche_partenaires', 'Notre démarche repose sur des partenaires de confiance — éleveurs, artisans et producteurs locaux avec qui nous travaillons depuis des années.'),
  ('histoire_vignette_image',       ''),
  ('histoire_vignette_titre',       'Un savoir-faire transmis depuis plusieurs générations.'),
  ('histoire_vignette_accroche',    'Père & Fils, boucherie artisanale à Ségoufielle depuis plusieurs générations.')
ON CONFLICT (cle) DO NOTHING;

# DESIGN.md — Maison Sabathé

> Charte graphique du site web.
> À lire avant toute intervention sur le design ou les composants UI.
> Si un élément visuel doit évoluer, mettre ce fichier à jour avant de modifier le code.

---

## 1. Identité visuelle

**Positionnement** : boucherie artisanale, locale, familiale (Père & Fils). Le site doit dégager une impression de qualité, de chaleur et d'authenticité — ni trop rustique, ni trop froid.

**Ton visuel** : sobre, premium, artisanal. Pas de couleurs criardes, pas d'effets tape-à-l'œil. Les supports print de la boucherie (affiches, flyers) utilisent des couleurs variées et événementielles — ce n'est pas la direction du site web qui doit rester cohérent et intemporel.

---

## 2. Palette de couleurs

### Couleurs principales

| Rôle | Nom | Hex | Usage |
|---|---|---|---|
| Primaire | Noir charbon | `#1A1A1A` | Textes, header, footer, fonds sombres |
| Accent | Beige doré | `#C4976A` | Boutons principaux, titres mis en avant, liens actifs |
| Fond | Blanc cassé | `#F9F5F0` | Fond général des pages |
| Fond secondaire | Blanc chaud | `#FFFFFF` | Cartes produits, formulaires, zones de contenu |

### Couleurs fonctionnelles

| Rôle | Nom | Hex | Usage |
|---|---|---|---|
| Erreur / Rupture | Rouge sobre | `#C0392B` | Badge "Rupture de stock", messages d'erreur |
| Succès | Vert sobre | `#27AE60` | Confirmations, messages de succès |
| Texte secondaire | Gris chaud | `#6B6560` | Descriptions, légendes, placeholders |
| Bordures | Beige clair | `#E8E0D5` | Séparateurs, bordures de cartes |

### Règles d'utilisation des couleurs

- Le **noir** et le **beige doré** sont les couleurs identitaires — toujours présentes ensemble dans le header
- Le **blanc cassé** `#F9F5F0` pour tous les fonds de page — jamais de blanc pur `#FFFFFF` en fond de page
- Le **beige doré** pour les call-to-action (boutons "Ajouter au panier", "Commander", "Voir les produits")
- Jamais de orange vif, rose ou couleurs criardes sur le site — ces couleurs sont réservées aux supports print événementiels
- Pour les sections saisonnières (lot flash, suggestions des fêtes, menu du moment) : utiliser des variantes plus chaudes du beige, jamais de nouvelles couleurs hors palette

---

## 3. Typographie

### Polices

| Rôle | Police | Source | Graisses utilisées |
|---|---|---|---|
| Titres | Playfair Display | Google Fonts (next/font) | 400, 700 |
| Corps / UI | Inter | Google Fonts (next/font) | 400, 500, 600 |

### Intégration Next.js

```typescript
// lib/fonts.ts
import { Playfair_Display, Inter } from 'next/font/google'

export const playfair = Playfair_Display({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-playfair',
})

export const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})
```

### Hiérarchie typographique

| Élément | Police | Taille | Graisse | Usage |
|---|---|---|---|---|
| H1 | Playfair Display | 48px / 3rem | 700 | Titre hero, titre de page principal |
| H2 | Playfair Display | 36px / 2.25rem | 700 | Titres de sections |
| H3 | Playfair Display | 24px / 1.5rem | 400 | Titres de cartes, sous-sections |
| Corps | Inter | 16px / 1rem | 400 | Textes courants, descriptions |
| UI | Inter | 14px / 0.875rem | 500 | Labels, boutons, navigation |
| Légende | Inter | 12px / 0.75rem | 400 | Captions, mentions légales |

### Règles typographiques

- Titres en **Playfair Display** uniquement — jamais pour les textes longs
- Corps et UI en **Inter** uniquement — jamais Playfair pour les petits textes
- Pas d'italique sauf pour les phrases d'accroche commerciales (Playfair Display italic)
- Interligne corps de texte : 1.6
- Longueur de ligne idéale : 65-75 caractères (appliquer `max-w-prose` Tailwind)

---

## 4. Logo

### Fichiers disponibles — à intégrer quand le projet Next.js est initialisé

```
/app
  favicon.ico         → onglet navigateur
  icon.png            → Android / PWA (192×192px)
  apple-icon.png      → iPhone / iPad (180×180px)
/public
  logo.png            → logo PNG fond transparent
```

- Le logo est en PNG avec fond transparent
- Next.js App Router détecte automatiquement favicon.ico, icon.png et apple-icon.png dans /app/
- Aucune configuration HTML manuelle nécessaire

### Description du logo
- Texte "Maison Sabathé" en Playfair Display (ou police proche)
- Sous-titre "Père & Fils" en version fine
- Pictogramme : couteau beige/doré sur fond noir, avec tête de vache blanche
- Fond du pictogramme : noir `#1A1A1A`
- Couleur du couteau : beige doré `#C4976A`

### Règles d'utilisation
- Toujours utiliser le logo original — ne jamais le recolorer ou le déformer
- Taille minimale : 120px de large
- Zone de protection : marge d'au moins 16px autour du logo
- Sur fond sombre : logo version claire
- Sur fond clair : logo version standard

---

## 5. Composants UI — directives

### Boutons

```
Bouton primaire   : fond #C4976A, texte #1A1A1A, hover fond #B4875A
Bouton secondaire : fond transparent, bordure #1A1A1A, texte #1A1A1A
Bouton danger     : fond #C0392B, texte blanc
Border-radius     : 4px (sobre, pas trop arrondi)
Padding           : 12px 24px
Font              : Inter 14px font-weight 500
```

### Cartes produits

```
Fond              : #FFFFFF
Bordure           : 1px solid #E8E0D5
Border-radius     : 8px
Ombre             : légère (shadow-sm Tailwind)
Image             : ratio 1:1, object-cover
Hover             : légère élévation (shadow-md)
```

### Badge "Rupture de stock"

```
Fond              : #FDECEA
Texte             : #C0392B
Border-radius     : 4px
Font              : Inter 12px font-weight 500
Position          : absolute top-2 left-2 sur la vignette
```

### Hero sections

```
Fond              : image de fond avec overlay noir semi-transparent (opacity 40-50%)
Titre             : Playfair Display, blanc, centré
Sous-titre        : Inter, blanc 80% opacity
Boutons           : version claire sur fond sombre
Hauteur desktop   : 60vh minimum
Hauteur mobile    : 50vh minimum
```

### Header sticky

```
Fond              : #1A1A1A
Texte navigation  : blanc, Inter 14px
Accent actif      : #C8A97E
Hauteur           : 64px desktop, 56px mobile
```

### Footer

```
Fond              : #1A1A1A
Texte             : blanc 80% opacity
Liens             : blanc, hover #C8A97E
```

---

## 6. Images

- Toutes les images uploadées sont converties en **WebP** (qualité 82%) avant stockage
- Toujours utiliser `next/image` — jamais de balise `<img>` directe
- `priority` obligatoire sur les images hero (LCP)
- Alt text systématique (nom du produit/lot par défaut)
- Ratio recommandé pour les photos produits : **1:1** (carré)
- Ratio recommandé pour les heroes : **16:9** ou **3:1** selon la section

---

## 7. Espacement et layout

- Grille : 12 colonnes, gouttière 24px
- Container max-width : 1280px, centré
- Padding horizontal page : 16px mobile, 24px tablette, 48px desktop
- Espacement entre sections : 80px desktop, 48px mobile
- Espacement entre éléments dans une section : 32px desktop, 24px mobile

---

## 8. Iconographie

- Bibliothèque : **Lucide React** (déjà intégrée avec shadcn/ui)
- Taille standard : 20px
- Couleur : hérite de la couleur du texte parent
- Pas d'icônes décoratives superflues — uniquement fonctionnelles

---

## 9. Notes pour les évolutions

- Si le client fournit un logo en SVG haute qualité → remplacer `/public/logo.svg` et mettre à jour ce fichier
- Si la palette évolue → mettre à jour les variables CSS dans `globals.css` ET ce fichier
- Si une nouvelle police est choisie → mettre à jour `lib/fonts.ts` ET ce fichier
- Ne jamais modifier le design sans mettre à jour ce fichier — c'est la source de vérité visuelle

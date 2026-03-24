# CHANGELOG.md — Maison Sabathé

> Historique des modifications importantes du projet.
> Mis à jour à chaque évolution significative, correction de bug notable, ou décision d'architecture.
> Format : [date] — [type] — [description] — [auteur/contexte]

---

## Format d'entrée

```
## [YYYY-MM-DD] — [TYPE] — [Titre court]

**Type** : INIT | FEATURE | FIX | SECURITY | PERF | MIGRATION | CONFIG | BREAKING
**Auteur** : [nom ou "Claude Code"]
**Contexte** : [pourquoi ce changement]

### Ce qui a changé
- ...

### Impact
- Pages / fonctionnalités affectées : ...
- Migrations Prisma : oui/non
- Variables d'environnement : ajoutées/modifiées/supprimées

### Tests effectués
- ...

### Notes
- ...
```

---

## [2025] — INIT — Initialisation du projet

**Type** : INIT
**Contexte** : Refonte complète du site maisonsabathe.fr depuis WordPress/WooCommerce vers Next.js 14.

### Décisions initiales
- Stack : Next.js 14 + Supabase + Prisma + NextAuth v5 + Resend + Vercel
- Pas de paiement en ligne (Stripe non utilisé)
- Pas de compte client (panier en cookie)
- Images converties en WebP via sharp avant stockage Supabase
- URL admin : `/gestion/`
- Numéro de commande : format `SAB-YYYY-XXXX`

### Référence
- BRIEF.md version initiale
- Audit Excel du site actuel
- Maquettes PowerPoint v7

---

*Les entrées suivantes seront ajoutées au fil du développement.*

'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ShoppingCart, AlertTriangle, Loader2 } from 'lucide-react'
import { soumettreCommande } from './actions'
import type { ActionResult } from './actions'
import type { ItemPanier } from '@/lib/panier'
import type { DateRetrait } from '@/lib/creneaux-retrait'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function fmt(v: number): string {
  return (
    v.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) +
    '\u00a0€'
  )
}

function prixLigneAffiche(item: ItemPanier): string {
  if (item.prixMin == null) return 'Prix en boutique'
  if (item.prixMax != null && item.prixMax !== item.prixMin) {
    return `De ${fmt(item.prixMin * item.quantite)} à ${fmt(item.prixMax * item.quantite)}`
  }
  return fmt(item.prixMin * item.quantite)
}

// ---------------------------------------------------------------------------
// Sous-composant : champ de formulaire
// ---------------------------------------------------------------------------

function Champ({
  label,
  name,
  type = 'text',
  required = false,
  placeholder,
  autoComplete,
  errors,
  children,
}: {
  label: string
  name: string
  type?: string
  required?: boolean
  placeholder?: string
  autoComplete?: string
  errors?: string[]
  children?: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={name} className="block font-inter text-sm font-medium text-charbon">
        {label}
        {required && <span className="text-rouge-sobre ml-0.5">*</span>}
      </label>
      {children ?? (
        <input
          id={name}
          name={name}
          type={type}
          required={required}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={[
            'w-full px-3 py-2.5 rounded-btn border font-inter text-sm text-charbon bg-white',
            'placeholder:text-gris-chaud/60 focus:outline-none focus:ring-2 focus:ring-beige-dore/50 transition-colors',
            errors?.length
              ? 'border-rouge-sobre focus:ring-rouge-sobre/30'
              : 'border-beige-clair focus:border-beige-dore',
          ].join(' ')}
        />
      )}
      {errors?.map((err, i) => (
        <p key={i} className="font-inter text-xs text-rouge-sobre">
          {err}
        </p>
      ))}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface Props {
  items: ItemPanier[]
  creneaux: DateRetrait[]
  rgpdTexte: string | null
}

// ---------------------------------------------------------------------------
// Composant principal
// ---------------------------------------------------------------------------

export function CommanderClient({ items, creneaux, rgpdTexte }: Props) {
  const [isPending, startTransition] = useTransition()
  const [result, setResult] = useState<ActionResult | null>(null)

  // Date / heure sélectionnées
  const [dateChoisie, setDateChoisie] = useState<string>(creneaux[0]?.date ?? '')
  const heuresDispo =
    creneaux.find((c) => c.date === dateChoisie)?.heures ?? []
  const [heureChoisie, setHeureChoisie] = useState<string>(heuresDispo[0] ?? '')

  const handleDateChange = (date: string) => {
    setDateChoisie(date)
    const heures = creneaux.find((c) => c.date === date)?.heures ?? []
    setHeureChoisie(heures[0] ?? '')
  }

  const totalMin = items.reduce((s, i) => s + (i.prixMin ?? 0) * i.quantite, 0)
  const totalMax = items.reduce((s, i) => {
    const p = i.prixMax != null ? i.prixMax : (i.prixMin ?? 0)
    return s + p * i.quantite
  }, 0)
  const totalAffiche =
    totalMin === totalMax ? fmt(totalMin) : `De ${fmt(totalMin)} à ${fmt(totalMax)}`

  // Données panier à envoyer (sans les prix — recalculés serveur)
  const panierPourEnvoi = items.map((i) => ({
    id: i.id,
    type: i.type,
    options: i.options,
    quantite: i.quantite,
  }))

  const errors = result?.errors ?? {}
  const erreurGenerale = errors['general']?.[0]

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setResult(null)
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const res = await soumettreCommande(formData)
      setResult(res)
    })
  }

  // Panier invalide (articles retirés depuis la soumission)
  if (result?.panierInvalide) {
    return (
      <main className="bg-blanc-casse min-h-screen">
        <div className="container py-8 lg:py-12 max-w-2xl mx-auto">
          <div className="bg-rouge-fond border border-rouge-sobre/20 rounded-card p-6 space-y-4">
            <div className="flex items-start gap-3">
              <AlertTriangle size={20} className="text-rouge-sobre shrink-0 mt-0.5" />
              <div className="space-y-2">
                <p className="font-inter text-sm font-medium text-rouge-sobre">
                  Certains articles ne sont plus disponibles
                </p>
                <ul className="font-inter text-sm text-rouge-sobre list-disc list-inside space-y-1">
                  {result.articlesRetirés?.map((nom, i) => (
                    <li key={i}>{nom}</li>
                  ))}
                </ul>
                <p className="font-inter text-sm text-rouge-sobre">
                  Veuillez retourner dans votre panier pour le mettre à jour.
                </p>
              </div>
            </div>
            <Link
              href="/panier"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-btn bg-rouge-sobre text-white font-inter text-sm font-medium hover:bg-rouge-sobre/90 transition-colors"
            >
              <ShoppingCart size={16} />
              Retour au panier
            </Link>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="bg-blanc-casse min-h-screen">
      <div className="container py-8 lg:py-12 max-w-4xl mx-auto">

        <h1 className="font-playfair text-h2 font-bold text-charbon mb-8">
          Ma commande
        </h1>

        <div className="lg:grid lg:grid-cols-[1fr_380px] lg:gap-10 lg:items-start">

          {/* ================================================================ */}
          {/* FORMULAIRE                                                        */}
          {/* ================================================================ */}
          <div className="space-y-8">

            {/* Bloc paiement en magasin */}
            <div className="bg-beige-clair/50 border border-beige-clair rounded-card p-5">
              <h2 className="font-playfair text-base font-bold text-charbon mb-2">
                Paiement en boutique
              </h2>
              <p className="font-inter text-sm text-gris-chaud leading-relaxed">
                Le règlement s&apos;effectue directement en boutique lors du retrait de votre
                commande. Aucun paiement en ligne n&apos;est requis. Le prix définitif vous sera
                communiqué par notre équipe lors du retrait.
              </p>
            </div>

            {/* Erreur générale */}
            {erreurGenerale && (
              <div className="p-4 rounded-card bg-rouge-fond border border-rouge-sobre/20 flex items-start gap-3">
                <AlertTriangle size={18} className="text-rouge-sobre shrink-0 mt-0.5" />
                <p className="font-inter text-sm text-rouge-sobre">{erreurGenerale}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-8">
              {/* Honeypot — champ invisible pour les robots */}
              <div aria-hidden="true" className="hidden" tabIndex={-1}>
                <input type="text" name="_website" tabIndex={-1} autoComplete="off" />
              </div>

              {/* Champ caché — données panier */}
              <input
                type="hidden"
                name="panier_items"
                value={JSON.stringify(panierPourEnvoi)}
              />

              {/* Coordonnées client */}
              <section className="space-y-5">
                <h2 className="font-playfair text-lg font-bold text-charbon">
                  Vos coordonnées
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Champ
                    label="Prénom"
                    name="prenom"
                    required
                    autoComplete="given-name"
                    errors={errors['prenom']}
                  />
                  <Champ
                    label="Nom"
                    name="nom"
                    required
                    autoComplete="family-name"
                    errors={errors['nom']}
                  />
                </div>

                <Champ
                  label="Ville"
                  name="ville"
                  required
                  autoComplete="address-level2"
                  placeholder="Ex : Ségoufielle"
                  errors={errors['ville']}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Champ
                    label="Téléphone"
                    name="telephone"
                    type="tel"
                    required
                    autoComplete="tel"
                    placeholder="06 01 02 03 04"
                    errors={errors['telephone']}
                  />
                  <Champ
                    label="Email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="votre@email.fr"
                    errors={errors['email']}
                  />
                </div>

                <Champ
                  label="Commentaire"
                  name="commentaire"
                  errors={errors['commentaire']}
                >
                  <textarea
                    id="commentaire"
                    name="commentaire"
                    rows={3}
                    placeholder="Précisions sur votre commande, demandes particulières…"
                    className={[
                      'w-full px-3 py-2.5 rounded-btn border font-inter text-sm text-charbon bg-white resize-none',
                      'placeholder:text-gris-chaud/60 focus:outline-none focus:ring-2 focus:ring-beige-dore/50 transition-colors',
                      errors['commentaire']?.length
                        ? 'border-rouge-sobre focus:ring-rouge-sobre/30'
                        : 'border-beige-clair focus:border-beige-dore',
                    ].join(' ')}
                  />
                  {errors['commentaire']?.map((err, i) => (
                    <p key={i} className="font-inter text-xs text-rouge-sobre">
                      {err}
                    </p>
                  ))}
                </Champ>
              </section>

              {/* Créneau de retrait */}
              <section className="space-y-5">
                <h2 className="font-playfair text-lg font-bold text-charbon">
                  Créneau de retrait
                </h2>

                {creneaux.length === 0 ? (
                  <p className="font-inter text-sm text-gris-chaud">
                    Aucun créneau disponible pour le moment. Veuillez nous contacter directement.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Date */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="date_retrait"
                        className="block font-inter text-sm font-medium text-charbon"
                      >
                        Date<span className="text-rouge-sobre ml-0.5">*</span>
                      </label>
                      <select
                        id="date_retrait"
                        name="date_retrait"
                        required
                        value={dateChoisie}
                        onChange={(e) => handleDateChange(e.target.value)}
                        className={[
                          'w-full px-3 py-2.5 rounded-btn border font-inter text-sm text-charbon bg-white',
                          'focus:outline-none focus:ring-2 focus:ring-beige-dore/50 transition-colors',
                          errors['date_retrait']?.length
                            ? 'border-rouge-sobre'
                            : 'border-beige-clair focus:border-beige-dore',
                        ].join(' ')}
                      >
                        {creneaux.map((c) => (
                          <option key={c.date} value={c.date}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                      {errors['date_retrait']?.map((err, i) => (
                        <p key={i} className="font-inter text-xs text-rouge-sobre">
                          {err}
                        </p>
                      ))}
                    </div>

                    {/* Heure */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="heure_retrait"
                        className="block font-inter text-sm font-medium text-charbon"
                      >
                        Heure<span className="text-rouge-sobre ml-0.5">*</span>
                      </label>
                      <select
                        id="heure_retrait"
                        name="heure_retrait"
                        required
                        value={heureChoisie}
                        onChange={(e) => setHeureChoisie(e.target.value)}
                        className={[
                          'w-full px-3 py-2.5 rounded-btn border font-inter text-sm text-charbon bg-white',
                          'focus:outline-none focus:ring-2 focus:ring-beige-dore/50 transition-colors',
                          errors['heure_retrait']?.length
                            ? 'border-rouge-sobre'
                            : 'border-beige-clair focus:border-beige-dore',
                        ].join(' ')}
                      >
                        {heuresDispo.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                      {errors['heure_retrait']?.map((err, i) => (
                        <p key={i} className="font-inter text-xs text-rouge-sobre">
                          {err}
                        </p>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              {/* RGPD */}
              <section className="space-y-3">
                <div className="flex items-start gap-3">
                  <input
                    id="rgpd"
                    name="rgpd"
                    type="checkbox"
                    required
                    className="mt-0.5 w-4 h-4 rounded border-beige-clair text-charbon accent-charbon shrink-0"
                  />
                  <label htmlFor="rgpd" className="font-inter text-xs text-gris-chaud leading-relaxed">
                    {rgpdTexte ??
                      'En soumettant ce formulaire, vous acceptez que vos données personnelles soient utilisées pour traiter votre commande, conformément à notre politique de confidentialité.'}
                    <span className="text-rouge-sobre ml-0.5">*</span>
                  </label>
                </div>
                {errors['rgpd']?.map((err, i) => (
                  <p key={i} className="font-inter text-xs text-rouge-sobre">
                    {err}
                  </p>
                ))}
              </section>

              {/* Submit */}
              <button
                type="submit"
                disabled={isPending || creneaux.length === 0}
                className={[
                  'w-full py-4 px-6 rounded-btn font-inter text-sm font-semibold transition-colors flex items-center justify-center gap-2',
                  isPending || creneaux.length === 0
                    ? 'bg-beige-clair text-gris-chaud cursor-not-allowed'
                    : 'bg-beige-dore hover:bg-beige-dore-hover text-charbon cursor-pointer',
                ].join(' ')}
              >
                {isPending ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Validation en cours…
                  </>
                ) : (
                  'Confirmer la commande'
                )}
              </button>
            </form>
          </div>

          {/* ================================================================ */}
          {/* RÉCAP PANIER (sidebar)                                           */}
          {/* ================================================================ */}
          <aside className="mt-10 lg:mt-0 lg:sticky lg:top-24 space-y-4">
            <h2 className="font-playfair text-lg font-bold text-charbon">
              Récapitulatif
            </h2>

            <div className="bg-white rounded-card border border-beige-clair divide-y divide-beige-clair">
              {items.map((item) => (
                <div key={`${item.id}-${JSON.stringify(item.options)}`} className="p-3 flex gap-3 items-start">
                  {/* Image */}
                  <div className="relative w-14 h-14 shrink-0 rounded-card overflow-hidden bg-blanc-casse border border-beige-clair">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.nom}
                        fill
                        className="object-cover"
                        sizes="56px"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <ShoppingCart size={16} className="text-beige-clair" />
                      </div>
                    )}
                  </div>

                  {/* Détail */}
                  <div className="flex-1 min-w-0">
                    <p className="font-inter text-xs font-medium text-charbon line-clamp-2">
                      {item.nom}
                    </p>
                    {Object.keys(item.options).length > 0 && (
                      <p className="font-inter text-xs text-gris-chaud mt-0.5">
                        {Object.entries(item.options)
                          .map(([k, v]) => `${k}\u00a0: ${v}`)
                          .join(' · ')}
                      </p>
                    )}
                    <p className="font-inter text-xs text-gris-chaud mt-0.5">
                      Qté : {item.quantite}
                    </p>
                  </div>

                  {/* Prix ligne */}
                  <p className="font-inter text-xs font-medium text-charbon tabular-nums whitespace-nowrap shrink-0">
                    {prixLigneAffiche(item)}
                  </p>
                </div>
              ))}
            </div>

            {/* Total */}
            <div className="bg-white rounded-card border border-beige-clair p-3 space-y-1">
              <div className="flex justify-between items-baseline">
                <span className="font-inter text-sm text-gris-chaud">Total indicatif</span>
                <span className="font-inter text-base font-semibold text-charbon tabular-nums">
                  {totalAffiche}
                </span>
              </div>
              <p className="font-inter text-xs text-gris-chaud italic">
                Prix définitif communiqué au retrait.
              </p>
            </div>

            {/* Modifier le panier */}
            <Link
              href="/panier"
              className="block text-center font-inter text-sm text-gris-chaud hover:text-charbon underline underline-offset-2 transition-colors"
            >
              Modifier le panier
            </Link>
          </aside>
        </div>
      </div>
    </main>
  )
}

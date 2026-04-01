'use client'

import { useFormState, useFormStatus } from 'react-dom'
import { submitContactTraiteur, type ContactTraiteurState } from './actions'

const initialState: ContactTraiteurState = { status: 'idle' }

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending} className="btn-primary w-full sm:w-auto disabled:opacity-60 disabled:cursor-not-allowed">
      {pending ? 'Envoi en cours…' : 'Envoyer ma demande'}
    </button>
  )
}

export function ContactTraiteurForm() {
  const [state, action] = useFormState(submitContactTraiteur, initialState)

  if (state.status === 'success') {
    return (
      <div className="rounded-card bg-blanc-casse border border-beige-clair p-6 text-center space-y-2">
        <p className="font-playfair text-xl font-bold text-charbon">Message envoyé !</p>
        <p className="font-inter text-sm text-gris-chaud">
          Nous avons bien reçu votre demande. Nous vous recontacterons dans les plus brefs délais.
        </p>
      </div>
    )
  }

  return (
    <form action={action} className="space-y-5">

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="nom" className="font-inter text-sm font-medium text-charbon">
            Nom <span className="text-rouge-sobre">*</span>
          </label>
          <input
            id="nom"
            name="nom"
            type="text"
            required
            autoComplete="family-name"
            className="w-full rounded-md border border-beige-clair bg-white px-3 py-2 font-inter text-sm text-charbon placeholder:text-gris-chaud/50 focus:outline-none focus:ring-2 focus:ring-beige-dore"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="prenom" className="font-inter text-sm font-medium text-charbon">
            Prénom <span className="text-rouge-sobre">*</span>
          </label>
          <input
            id="prenom"
            name="prenom"
            type="text"
            required
            autoComplete="given-name"
            className="w-full rounded-md border border-beige-clair bg-white px-3 py-2 font-inter text-sm text-charbon placeholder:text-gris-chaud/50 focus:outline-none focus:ring-2 focus:ring-beige-dore"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="ville" className="font-inter text-sm font-medium text-charbon">
          Ville
        </label>
        <input
          id="ville"
          name="ville"
          type="text"
          autoComplete="address-level2"
          className="w-full rounded-md border border-beige-clair bg-white px-3 py-2 font-inter text-sm text-charbon placeholder:text-gris-chaud/50 focus:outline-none focus:ring-2 focus:ring-beige-dore"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="telephone" className="font-inter text-sm font-medium text-charbon">
            Téléphone <span className="text-rouge-sobre">*</span>
          </label>
          <input
            id="telephone"
            name="telephone"
            type="tel"
            required
            autoComplete="tel"
            className="w-full rounded-md border border-beige-clair bg-white px-3 py-2 font-inter text-sm text-charbon placeholder:text-gris-chaud/50 focus:outline-none focus:ring-2 focus:ring-beige-dore"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="email" className="font-inter text-sm font-medium text-charbon">
            Email <span className="text-rouge-sobre">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className="w-full rounded-md border border-beige-clair bg-white px-3 py-2 font-inter text-sm text-charbon placeholder:text-gris-chaud/50 focus:outline-none focus:ring-2 focus:ring-beige-dore"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="commentaire" className="font-inter text-sm font-medium text-charbon">
          Votre demande
        </label>
        <textarea
          id="commentaire"
          name="commentaire"
          rows={4}
          placeholder="Décrivez votre événement, le nombre de personnes, vos souhaits…"
          className="w-full rounded-md border border-beige-clair bg-white px-3 py-2 font-inter text-sm text-charbon placeholder:text-gris-chaud/50 focus:outline-none focus:ring-2 focus:ring-beige-dore resize-none"
        />
      </div>

      {/* Honeypot */}
      <input type="text" name="_hp" className="hidden" tabIndex={-1} aria-hidden="true" />

      {/* RGPD */}
      <div className="flex items-start gap-3">
        <input
          id="rgpd"
          name="rgpd"
          type="checkbox"
          required
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-beige-clair accent-beige-dore"
        />
        <label htmlFor="rgpd" className="font-inter text-xs text-gris-chaud leading-relaxed">
          J&apos;accepte que mes données soient utilisées pour traiter ma demande. Elles ne seront pas transmises à des tiers.
        </label>
      </div>

      {/* Erreur */}
      {state.status === 'error' && (
        <p className="font-inter text-sm text-rouge-sobre">{state.message}</p>
      )}

      <SubmitButton />

    </form>
  )
}

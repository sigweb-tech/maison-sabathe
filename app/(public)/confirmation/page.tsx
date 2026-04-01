import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { CheckCircle, MapPin, Clock, ShoppingCart } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import type { LigneCommandeSnapshot } from '@/lib/snapshot-commande'
import { ViderPanier } from './_vider-panier'

export const metadata: Metadata = {
  title: 'Commande confirmée — Maison Sabathé',
  robots: { index: false, follow: false },
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function fmt(v: number): string {
  return (
    v.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) +
    '\u00a0€'
  )
}

function formatDateRetrait(dateStr: string): string {
  // dateStr = "YYYY-MM-DD" — on construit la date en heure locale pour éviter le décalage UTC
  const [year, month, day] = dateStr.split('-').map(Number)
  const date = new Date(year, (month ?? 1) - 1, day ?? 1)
  return date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

// ---------------------------------------------------------------------------
// État vide / absent
// ---------------------------------------------------------------------------

function PageEtatVide({
  titre,
  message,
}: {
  titre: string
  message: string
}) {
  return (
    <main className="bg-blanc-casse min-h-screen">
      <div className="container py-16 lg:py-24 max-w-xl mx-auto text-center space-y-5">
        <p className="font-playfair text-2xl font-bold text-charbon">{titre}</p>
        <p className="font-inter text-sm text-gris-chaud leading-relaxed">{message}</p>
        <Link
          href="/"
          className="inline-flex items-center px-6 py-3 rounded-btn bg-beige-dore hover:bg-beige-dore-hover text-charbon font-inter text-sm font-medium transition-colors"
        >
          Retour à l&apos;accueil
        </Link>
      </div>
    </main>
  )
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

type Props = {
  searchParams: Record<string, string | string[] | undefined>
}

export default async function ConfirmationPage({ searchParams }: Props) {
  const numeroParam = searchParams['numero']
  const numero = Array.isArray(numeroParam) ? numeroParam[0] : numeroParam

  // Cas honeypot : bot redirigé ici silencieusement, on affiche juste un merci
  if (searchParams['honeypot'] === '1') {
    return (
      <>
        <ViderPanier />
        <PageEtatVide
          titre="Merci pour votre message"
          message="Votre demande a bien été prise en compte."
        />
      </>
    )
  }

  // Numéro absent
  if (!numero || !numero.startsWith('SAB-')) {
    return (
      <PageEtatVide
        titre="Aucune commande à afficher"
        message="Vous n'avez pas de commande à afficher. Découvrez notre sélection de produits artisanaux."
      />
    )
  }

  // Chargement de la commande depuis Supabase
  const supabase = createClient()
  const { data: commande, error } = await supabase
    .from('commandes')
    .select('*')
    .eq('numero', numero)
    .is('deleted_at', null)
    .single()

  if (error || !commande) {
    return (
      <PageEtatVide
        titre="Commande introuvable"
        message="Nous n'avons pas trouvé cette commande. Si vous venez de passer commande, votre confirmation vous a été envoyée par email."
      />
    )
  }

  // Parsing du snapshot
  const lignes: LigneCommandeSnapshot[] = Array.isArray(commande.produits)
    ? (commande.produits as LigneCommandeSnapshot[])
    : []

  const dateLabel = formatDateRetrait(commande.date_retrait as string)
  const sousTotal = commande.sous_total as number
  const total = commande.total as number

  return (
    <>
      {/* Vide le panier côté client après confirmation */}
      <ViderPanier />

      <main className="bg-blanc-casse min-h-screen">
        <div className="container py-8 lg:py-12 max-w-3xl mx-auto space-y-8">

          {/* ================================================================ */}
          {/* EN-TÊTE — Confirmation                                           */}
          {/* ================================================================ */}
          <div className="text-center space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-vert-sobre/10 border border-vert-sobre/20">
              <CheckCircle size={32} className="text-vert-sobre" />
            </div>
            <h1 className="font-playfair text-h2 font-bold text-charbon">
              Commande confirmée
            </h1>
            <p className="font-inter text-base text-gris-chaud">
              Merci pour votre commande. Nous vous attendons en boutique !
            </p>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-btn bg-charbon text-white">
              <span className="font-inter text-xs text-white/70">Numéro de commande</span>
              <span className="font-playfair text-base font-bold text-white tracking-wide">
                {commande.numero as string}
              </span>
            </div>
          </div>

          {/* ================================================================ */}
          {/* PAIEMENT EN BOUTIQUE                                             */}
          {/* ================================================================ */}
          <div className="bg-beige-clair/50 border border-beige-clair rounded-card p-5">
            <h2 className="font-playfair text-base font-bold text-charbon mb-2">
              Paiement en boutique
            </h2>
            <p className="font-inter text-sm text-gris-chaud leading-relaxed">
              Le règlement s&apos;effectue directement en boutique lors du retrait de votre
              commande. Le prix définitif vous sera communiqué par notre équipe — les prix
              indiqués sont donnés à titre indicatif.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* ============================================================== */}
            {/* INFORMATIONS CLIENT                                             */}
            {/* ============================================================== */}
            <section className="bg-white rounded-card border border-beige-clair p-5 space-y-4">
              <h2 className="font-playfair text-base font-bold text-charbon">
                Vos informations
              </h2>
              <dl className="space-y-2 divide-y divide-beige-clair">
                <div className="flex justify-between pt-2 gap-4">
                  <dt className="font-inter text-sm text-gris-chaud shrink-0">Nom</dt>
                  <dd className="font-inter text-sm font-medium text-charbon text-right">
                    {commande.prenom as string} {commande.nom as string}
                  </dd>
                </div>
                <div className="flex justify-between pt-2 gap-4">
                  <dt className="font-inter text-sm text-gris-chaud shrink-0">Ville</dt>
                  <dd className="font-inter text-sm font-medium text-charbon text-right">
                    {commande.ville as string}
                  </dd>
                </div>
                <div className="flex justify-between pt-2 gap-4">
                  <dt className="font-inter text-sm text-gris-chaud shrink-0">Téléphone</dt>
                  <dd className="font-inter text-sm font-medium text-charbon text-right">
                    {commande.telephone as string}
                  </dd>
                </div>
                <div className="flex justify-between pt-2 gap-4">
                  <dt className="font-inter text-sm text-gris-chaud shrink-0">Email</dt>
                  <dd className="font-inter text-sm font-medium text-charbon text-right break-all">
                    {commande.email as string}
                  </dd>
                </div>
                {commande.commentaire && (
                  <div className="flex justify-between pt-2 gap-4">
                    <dt className="font-inter text-sm text-gris-chaud shrink-0">Commentaire</dt>
                    <dd className="font-inter text-sm text-charbon text-right">
                      {commande.commentaire as string}
                    </dd>
                  </div>
                )}
              </dl>
            </section>

            {/* ============================================================== */}
            {/* RETRAIT                                                          */}
            {/* ============================================================== */}
            <section className="bg-white rounded-card border border-beige-clair p-5 space-y-4">
              <h2 className="font-playfair text-base font-bold text-charbon">
                Retrait en boutique
              </h2>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Clock size={18} className="text-beige-dore shrink-0 mt-0.5" />
                  <div>
                    <p className="font-inter text-sm font-medium text-charbon capitalize">
                      {dateLabel}
                    </p>
                    <p className="font-inter text-sm text-gris-chaud">
                      à {commande.heure_retrait as string}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin size={18} className="text-beige-dore shrink-0 mt-0.5" />
                  <div>
                    <p className="font-inter text-sm font-medium text-charbon">
                      Maison Sabathé
                    </p>
                    <p className="font-inter text-sm text-gris-chaud">
                      Ségoufielle (32600)
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* ================================================================ */}
          {/* ARTICLES COMMANDÉS                                               */}
          {/* ================================================================ */}
          <section className="space-y-4">
            <h2 className="font-playfair text-base font-bold text-charbon">
              Articles commandés
            </h2>

            <div className="bg-white rounded-card border border-beige-clair divide-y divide-beige-clair">
              {lignes.map((ligne, index) => (
                <div key={`${ligne.id}-${index}`} className="p-4 flex gap-4 items-start">
                  {/* Image */}
                  <div className="relative w-16 h-16 shrink-0 rounded-card overflow-hidden bg-blanc-casse border border-beige-clair">
                    {ligne.image ? (
                      <Image
                        src={ligne.image}
                        alt={ligne.nom}
                        fill
                        className="object-cover"
                        sizes="64px"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <ShoppingCart size={16} className="text-beige-clair" />
                      </div>
                    )}
                  </div>

                  {/* Détail */}
                  <div className="flex-1 min-w-0">
                    <p className="font-inter text-sm font-medium text-charbon">
                      {ligne.nom}
                    </p>
                    {Object.keys(ligne.options).length > 0 && (
                      <p className="font-inter text-xs text-gris-chaud mt-0.5">
                        {Object.entries(ligne.options)
                          .map(([k, v]) => `${k}\u00a0: ${v}`)
                          .join(' · ')}
                      </p>
                    )}
                    <p className="font-inter text-xs text-gris-chaud mt-0.5">
                      Qté&nbsp;: {ligne.quantite}
                    </p>
                  </div>

                  {/* Prix ligne */}
                  <div className="shrink-0 text-right">
                    <p className="font-inter text-sm font-medium text-charbon tabular-nums">
                      {ligne.sousTotal != null ? fmt(ligne.sousTotal) : ligne.libelléPrix}
                    </p>
                    <p className="font-inter text-xs text-gris-chaud mt-0.5">
                      {ligne.libelléPrix} × {ligne.quantite}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Totaux */}
            <div className="bg-white rounded-card border border-beige-clair p-4 space-y-2">
              {sousTotal !== total && (
                <div className="flex justify-between font-inter text-sm text-gris-chaud">
                  <span>Sous-total</span>
                  <span className="tabular-nums">{fmt(sousTotal)}</span>
                </div>
              )}
              <div className="flex justify-between items-baseline">
                <span className="font-inter text-sm font-medium text-charbon">Total indicatif</span>
                <span className="font-playfair text-xl font-bold text-charbon tabular-nums">
                  {fmt(total)}
                </span>
              </div>
              <p className="font-inter text-xs text-gris-chaud italic">
                Prix indicatif — le montant définitif vous est communiqué au retrait.
              </p>
            </div>
          </section>

          {/* ================================================================ */}
          {/* CTA retour catalogue                                             */}
          {/* ================================================================ */}
          <div className="text-center pt-2">
            <Link
              href="/nos-produits"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-btn border border-beige-clair font-inter text-sm font-medium text-gris-chaud hover:border-charbon hover:text-charbon transition-colors"
            >
              Continuer mes achats
            </Link>
          </div>

        </div>
      </main>
    </>
  )
}

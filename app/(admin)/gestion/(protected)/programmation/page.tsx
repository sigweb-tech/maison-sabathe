import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import type { Tables } from '@/types/database'
import { LotFlashProgrammationForm } from './_lot-flash-form'
import { DeleteCreneauButton } from './_delete-creneau-button'
import { ActiverCreneauButton } from './_activer-creneau-button'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type ProgrammationRow = Tables<'programmation'> & {
  lots_flash: Pick<Tables<'lots_flash'>, 'id' | 'nom' | 'slug'> | null
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatDatetime(iso: string): string {
  return new Date(iso).toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

type StatutCreneau = 'actif' | 'programme' | 'expire' | 'brouillon'

function statutCreneau(row: ProgrammationRow): StatutCreneau {
  if (!row.published) return 'brouillon'
  const now = new Date()
  const debut = new Date(row.date_debut)
  const fin   = new Date(row.date_fin)
  if (fin <= now)    return 'expire'
  if (debut > now)   return 'programme'
  return 'actif'
}

const statutConfig: Record<StatutCreneau, { label: string; color: string }> = {
  actif:      { label: 'Actif',      color: 'text-vert-ok bg-vert-ok/10' },
  programme:  { label: 'Programmé',  color: 'text-beige-dore bg-beige-dore/10' },
  expire:     { label: 'Expiré',     color: 'text-rouge-sobre bg-rouge-sobre/10' },
  brouillon:  { label: 'Brouillon',  color: 'text-gris-chaud bg-gris-chaud/10' },
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function ProgrammationPage() {
  const supabase = createClient()

  const now = new Date()

  // Requêtes en parallèle
  const [{ data: rawCreneaux }, { data: lotsFlash }] = await Promise.all([
    supabase
      .from('programmation')
      .select('*, lots_flash(id, nom, slug)')
      .eq('type', 'lot-flash')
      .is('deleted_at', null)
      .order('date_debut', { ascending: false }),
    supabase
      .from('lots_flash')
      .select('id, nom, published')
      .is('deleted_at', null)
      .order('nom', { ascending: true }),
  ])

  const creneaux: ProgrammationRow[] = (rawCreneaux ?? []) as ProgrammationRow[]

  // Créneaux futurs (publiés ou brouillon) vs historique (expirés uniquement)
  const actifs    = creneaux.filter(c => new Date(c.date_fin) > now)
  const historique = creneaux.filter(c => new Date(c.date_fin) <= now)

  const lots = (lotsFlash ?? []) as Pick<Tables<'lots_flash'>, 'id' | 'nom' | 'published'>[]

  return (
    <>
      {/* ------------------------------------------------------------------ */}
      {/* En-tête                                                             */}
      {/* ------------------------------------------------------------------ */}
      <div className="mb-6">
        <h1 className="font-playfair text-2xl font-bold text-charbon">Programmation</h1>
        <p className="font-inter text-sm text-gris-chaud mt-0.5">
          Planification de la diffusion des contenus éphémères sur le site.
        </p>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Section LOT FLASH                                                   */}
      {/* ------------------------------------------------------------------ */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-playfair text-lg font-semibold text-charbon">Lot flash</h2>
          <Link
            href="/gestion/lots-flash"
            className="text-xs font-inter text-beige-dore hover:text-beige-dore-hover transition-colors"
          >
            Gérer la bibliothèque →
          </Link>
        </div>

        {/* Créneaux actifs / à venir */}
        {actifs.length > 0 ? (
          <div className="space-y-3 mb-5">
            {actifs.map((creneau) => {
              const statut = statutCreneau(creneau)
              const cfg    = statutConfig[statut]

              return (
                <div
                  key={creneau.id}
                  className="bg-white border border-beige-clair rounded-card p-4 flex flex-col sm:flex-row sm:items-center gap-3"
                >
                  {/* Badge statut */}
                  <span className={`self-start shrink-0 px-2 py-0.5 rounded-full text-xs font-inter font-medium ${cfg.color}`}>
                    {cfg.label}
                  </span>

                  {/* Infos */}
                  <div className="flex-1 min-w-0">
                    <p className="font-inter text-sm font-medium text-charbon truncate">
                      {creneau.lots_flash?.nom ?? '—'}
                    </p>
                    <p className="font-inter text-xs text-gris-chaud mt-0.5">
                      {formatDatetime(creneau.date_debut)} → {formatDatetime(creneau.date_fin)}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-3 shrink-0">
                    {creneau.lots_flash?.slug && (
                      <Link
                        href={`/gestion/lots-flash/${creneau.lot_flash_id}/modifier`}
                        className="text-xs font-inter text-beige-dore hover:text-beige-dore-hover transition-colors"
                      >
                        Voir la fiche
                      </Link>
                    )}
                    {!creneau.published && creneau.lot_flash_id && (
                      <ActiverCreneauButton id={creneau.id} lotFlashId={creneau.lot_flash_id} />
                    )}
                    <DeleteCreneauButton id={creneau.id} lotFlashId={creneau.lot_flash_id} />
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="bg-white border border-dashed border-beige-clair rounded-card p-5 mb-5 text-center">
            <p className="font-inter text-sm text-gris-chaud">
              Aucun lot flash programmé actuellement.
            </p>
          </div>
        )}

        {/* Formulaire de programmation */}
        <div className="bg-white border border-beige-clair rounded-card p-5">
          <p className="font-inter text-xs font-medium text-gris-chaud uppercase tracking-wide mb-4">
            Programmer un lot flash
          </p>
          <LotFlashProgrammationForm lots={lots} />
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Sections futures (placeholder)                                      */}
      {/* ------------------------------------------------------------------ */}
      <section className="mb-8">
        <h2 className="font-playfair text-lg font-semibold text-charbon mb-3">
          Menu du moment
          <span className="ml-2 text-xs font-inter font-normal text-gris-chaud/60">à venir</span>
        </h2>
        <div className="bg-white border border-dashed border-beige-clair rounded-card p-5 text-center">
          <p className="font-inter text-sm text-gris-chaud/60">
            La programmation du menu du moment sera disponible prochainement.
          </p>
        </div>
      </section>

      <section className="mb-8">
        <h2 className="font-playfair text-lg font-semibold text-charbon mb-3">
          Suggestions des fêtes
          <span className="ml-2 text-xs font-inter font-normal text-gris-chaud/60">à venir</span>
        </h2>
        <div className="bg-white border border-dashed border-beige-clair rounded-card p-5 text-center">
          <p className="font-inter text-sm text-gris-chaud/60">
            La programmation des suggestions des fêtes sera disponible prochainement.
          </p>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Historique lot flash                                                */}
      {/* ------------------------------------------------------------------ */}
      {historique.length > 0 && (
        <section>
          <h2 className="font-inter text-xs font-medium text-gris-chaud uppercase tracking-wide mb-3">
            Historique lot flash
          </h2>
          <div className="bg-white border border-beige-clair rounded-card overflow-hidden">
            <table className="w-full text-sm font-inter">
              <thead className="bg-blanc-casse border-b border-beige-clair">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gris-chaud uppercase tracking-wide">
                    Lot flash
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gris-chaud uppercase tracking-wide hidden md:table-cell">
                    Période
                  </th>
                  <th className="text-center px-3 py-3 text-xs font-medium text-gris-chaud uppercase tracking-wide">
                    Statut
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige-clair">
                {historique.map((creneau) => {
                  const statut = statutCreneau(creneau)
                  const cfg    = statutConfig[statut]
                  return (
                    <tr key={creneau.id} className="hover:bg-blanc-casse transition-colors">
                      <td className="px-4 py-3 font-medium text-charbon">
                        {creneau.lots_flash?.nom ?? '—'}
                      </td>
                      <td className="px-4 py-3 text-gris-chaud text-xs hidden md:table-cell">
                        {formatDatetime(creneau.date_debut)} → {formatDatetime(creneau.date_fin)}
                      </td>
                      <td className="px-3 py-3 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-inter font-medium ${cfg.color}`}>
                          {cfg.label}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  )
}

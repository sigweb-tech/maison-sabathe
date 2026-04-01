/**
 * lib/creneaux-retrait.ts — Maison Sabathé
 *
 * Logique serveur pour générer les créneaux de retrait disponibles.
 * Lit les paramètres admin depuis Supabase :
 *   retrait_heure_limite       — heure (entier) au-delà de laquelle le retrait est le lendemain
 *   retrait_delai_matin        — heure de retrait si commande avant la limite (ex : "15:00")
 *   retrait_delai_apres_midi   — heure d'ouverture du lendemain (ex : "08:30")
 *   creneaux_bloques           — JSON array de dates YYYY-MM-DD bloquées
 *
 * À utiliser UNIQUEMENT côté serveur (Server Component, Server Action).
 */

import { createClient } from '@/lib/supabase/server'

export interface DateRetrait {
  date: string       // YYYY-MM-DD
  label: string      // "Lundi 15 janvier"
  heures: string[]   // ["08:30", "09:00", ...]
}

function formatDateLabel(date: Date): string {
  return date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
}

/**
 * Génère les créneaux horaires de hh:mm (toutes les 30 min) entre debut et fin inclus.
 * fin par défaut : "19:00"
 */
function genererCreneaux(debut: string, fin = '19:00'): string[] {
  const [hDeb, mDeb] = debut.split(':').map(Number)
  const [hFin, mFin] = fin.split(':').map(Number)
  const heures: string[] = []
  let h = hDeb
  let m = mDeb
  while (h < hFin || (h === hFin && m <= mFin)) {
    heures.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`)
    m += 30
    if (m >= 60) { m -= 60; h++ }
  }
  return heures
}

export async function getCreneauxDisponibles(): Promise<DateRetrait[]> {
  const supabase = createClient()

  const { data: params } = await supabase
    .from('parametres')
    .select('cle, valeur')
    .in('cle', [
      'retrait_heure_limite',
      'retrait_delai_matin',
      'retrait_delai_apres_midi',
      'creneaux_bloques',
    ])

  const p: Record<string, string> = {}
  for (const row of params ?? []) {
    p[row.cle] = row.valeur
  }

  const heureLimite = parseInt(p['retrait_heure_limite'] ?? '12', 10)
  const delaiMatin = p['retrait_delai_matin'] ?? '15:00'
  const delaiApresMidi = p['retrait_delai_apres_midi'] ?? '08:30'

  let creneauxBloques: string[] = []
  try {
    creneauxBloques = p['creneaux_bloques'] ? (JSON.parse(p['creneaux_bloques']) as string[]) : []
  } catch {
    creneauxBloques = []
  }

  const now = new Date()
  const heureActuelle = now.getHours() + now.getMinutes() / 60
  const résultat: DateRetrait[] = []

  for (let i = 0; i < 14; i++) {
    const date = new Date(now)
    date.setDate(date.getDate() + i)
    date.setHours(0, 0, 0, 0)
    const dateStr = date.toISOString().split('T')[0]

    if (creneauxBloques.includes(dateStr)) continue

    let heures: string[]

    if (i === 0) {
      if (heureActuelle < heureLimite) {
        // Commande avant la limite → retrait possible ce jour dès delaiMatin
        heures = genererCreneaux(delaiMatin)
      } else {
        // Après la limite → pas de retrait possible aujourd'hui
        continue
      }
    } else {
      // Jours suivants → retrait dès l'heure d'ouverture
      heures = genererCreneaux(delaiApresMidi)
    }

    if (heures.length === 0) continue

    résultat.push({
      date: dateStr,
      label: formatDateLabel(date),
      heures,
    })
  }

  return résultat
}

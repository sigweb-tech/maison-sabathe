/**
 * lib/supabase/server.ts
 *
 * Client Supabase côté serveur avec gestion des cookies (Next.js App Router).
 * À utiliser dans : Server Components, Server Actions, Route Handlers.
 *
 * La session est lue/écrite via les cookies Next.js. Le middleware rafraîchit
 * le token à chaque requête — ne pas appeler getSession() ici, uniquement getUser().
 */

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

/**
 * Note sur le typage : notre types/database.ts est un type manuel qui ne
 * contient pas les champs `Relationships` et `Views` attendus par le générique
 * de @supabase/ssr. Passer le générique Database entraînerait des types `never`
 * sur les résultats de requêtes. On n'utilise donc pas le générique ici, et on
 * annote explicitement les résultats à l'aide des types importés depuis
 * types/database.ts aux points d'utilisation.
 */

export function createClient() {
  const cookieStore = cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Appelé depuis un Server Component (lecture seule des cookies).
            // L'actualisation du token est gérée par le middleware.
          }
        },
      },
    }
  )
}

/**
 * Client Supabase admin (service role) — bypass le RLS.
 * À utiliser UNIQUEMENT côté serveur pour les opérations nécessitant
 * des droits élevés (upload images, suppression RGPD, etc.).
 * Ne jamais exposer la clé service_role au client.
 */
export function createAdminClient() {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!serviceKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY manquant')
  }

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    serviceKey,
    {
      cookies: {
        getAll() { return [] },
        setAll() {},
      },
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  )
}

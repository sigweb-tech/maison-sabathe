/**
 * lib/supabase/browser.ts
 *
 * Client Supabase côté navigateur.
 * À utiliser uniquement dans les composants "use client" qui ont besoin
 * d'interagir avec Supabase directement (cas rares, préférer les Server Actions).
 */

'use client'

import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '@/types/database'

export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Variables Supabase manquantes : NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY requis')
}

/**
 * Client Supabase public — à utiliser dans les Server Components et API routes
 * pour les opérations en lecture (soumis au RLS)
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

/**
 * Client Supabase admin (service role) — bypass le RLS
 * À utiliser UNIQUEMENT côté serveur pour les uploads d'images et opérations admin
 * Ne jamais exposer au client
 */
export function createAdminClient() {
  if (!supabaseServiceKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY manquant — requis pour les opérations admin')
  }
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}

/**
 * Noms des buckets Supabase Storage
 */
export const STORAGE_BUCKETS = {
  IMAGES: 'images',
} as const

/**
 * Génère l'URL publique d'une image dans Supabase Storage
 */
export function getPublicImageUrl(path: string): string {
  const { data } = supabase.storage.from(STORAGE_BUCKETS.IMAGES).getPublicUrl(path)
  return data.publicUrl
}

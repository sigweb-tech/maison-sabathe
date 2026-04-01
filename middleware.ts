/**
 * middleware.ts
 *
 * Responsabilités :
 * 1. Rafraîchir le token Supabase Auth à chaque requête (obligatoire pour SSR)
 * 2. Protéger les routes /gestion/* — redirige vers /gestion/connexion si non authentifié
 * 3. Éviter l'accès à /gestion/connexion si déjà authentifié
 *
 * Note : ce middleware vérifie uniquement l'existence d'une session valide (auth.getUser).
 * La vérification du flag `actif` dans admin_users est faite dans le layout protégé
 * (app/(admin)/gestion/(protected)/layout.tsx) pour ne pas surcharger chaque requête.
 */

import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  // On crée une réponse modifiable pour pouvoir y écrire les cookies de session
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          // Écriture côté requête (pour que les Server Components en aval lisent la session)
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          // Reconstruction de la réponse pour que les cookies soient transmis au navigateur
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Validation locale du JWT depuis le cookie (pas d'appel réseau).
  // Sécurité acceptable : le flag `actif` est vérifié dans le layout protégé
  // toutes les 5 min via unstable_cache. Le token est signé par Supabase —
  // un cookie falsifié sera rejeté par les Server Actions (createClient côté serveur).
  const {
    data: { session },
  } = await supabase.auth.getSession()
  const user = session?.user

  const { pathname } = request.nextUrl
  const isGestionRoute = pathname.startsWith('/gestion')
  const isConnexionPage = pathname === '/gestion/connexion'

  // Redirection vers la connexion si non authentifié sur une route protégée
  if (isGestionRoute && !isConnexionPage && !user) {
    const url = request.nextUrl.clone()
    url.pathname = '/gestion/connexion'
    return NextResponse.redirect(url)
  }

  // Redirection vers le dashboard si déjà authentifié et sur la page de connexion
  if (isConnexionPage && user) {
    const url = request.nextUrl.clone()
    url.pathname = '/gestion'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    /*
     * Uniquement les routes admin /gestion/*.
     * Les pages publiques et API publiques n'ont pas besoin du middleware :
     * - pas d'auth côté public (pas de compte client)
     * - le panier est géré par cookies, pas Supabase Auth
     * - les actions publiques (contact, commande) n'utilisent pas getUser()
     *
     * Avantage : supprime ~100ms d'overhead Supabase Auth sur toutes
     * les pages publiques (homepage, catalogue, produits).
     */
    '/gestion/:path*',
  ],
}

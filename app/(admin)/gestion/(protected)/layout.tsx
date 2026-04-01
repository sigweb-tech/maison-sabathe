import Link from 'next/link'
import { redirect } from 'next/navigation'
import { unstable_cache } from 'next/cache'
import { createClient, createAdminClient } from '@/lib/supabase/server'
import type { Tables } from '@/types/database'
import { logout } from '../actions'

/**
 * Cache de 5 minutes pour le profil admin.
 * Utilise le service role client (pas de cookies) pour pouvoir
 * fonctionner dans unstable_cache hors contexte de requête.
 * Clé de cache : [userId] → un cache distinct par compte admin.
 */
const getAdminProfile = unstable_cache(
  async (userId: string) => {
    const supabase = createAdminClient()
    const { data } = await supabase
      .from('admin_users')
      .select('actif, nom')
      .eq('auth_user_id', userId)
      .single()
    return data as Pick<Tables<'admin_users'>, 'actif' | 'nom'> | null
  },
  ['admin-profile'],
  { revalidate: 300 }
)

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = createClient()

  // getSession() lit le JWT depuis le cookie sans appel réseau.
  // Sécurité : le middleware valide le token via getUser() à chaque requête.
  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (!session?.user) redirect('/gestion/connexion')

  const adminProfile = await getAdminProfile(session.user.id)

  if (!adminProfile?.actif) {
    redirect('/gestion/connexion?erreur=acces-refuse')
  }

  const nomAffiché = adminProfile.nom ?? session.user.email

  return (
    <div className="min-h-screen bg-blanc-casse">
      <header className="bg-charbon text-white sticky top-0 z-10">
        <div className="page-container flex items-center justify-between h-14">
          <Link
            href="/gestion"
            className="font-playfair text-base font-bold text-white hover:text-beige-clair transition-colors"
          >
            Maison Sabathé
          </Link>

          <div className="flex items-center gap-4">
            <span className="text-sm font-inter text-gris-chaud hidden sm:block truncate max-w-[180px]">
              {nomAffiché}
            </span>
            <form action={logout}>
              <button
                type="submit"
                className="text-xs font-inter text-gris-chaud hover:text-white transition-colors"
              >
                Déconnexion
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="page-container py-8">{children}</main>
    </div>
  )
}

import type { Metadata } from 'next'
import { login } from './actions'

export const metadata: Metadata = {
  title: 'Connexion',
  robots: { index: false, follow: false },
}

const ERREURS: Record<string, string> = {
  'identifiants-incorrects': "Email ou mot de passe incorrect.",
  'champs-invalides': "Veuillez renseigner un email et un mot de passe valides.",
  'acces-refuse': "Ce compte n'est pas autorisé à accéder à l'administration.",
}

export default function ConnexionPage({
  searchParams,
}: {
  searchParams: { erreur?: string }
}) {
  const messageErreur = searchParams.erreur ? ERREURS[searchParams.erreur] : null

  return (
    <div className="min-h-screen bg-blanc-casse flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* En-tête */}
        <div className="text-center mb-8">
          <p className="font-inter text-xs font-medium tracking-widest uppercase text-gris-chaud mb-1">
            Administration
          </p>
          <h1 className="font-playfair text-2xl font-bold text-charbon">
            Maison Sabathé
          </h1>
        </div>

        {/* Carte formulaire */}
        <div className="bg-white rounded-card shadow-sm border border-beige-clair p-8">
          <h2 className="font-inter text-base font-semibold text-charbon mb-6">
            Connexion
          </h2>

          {/* Message d'erreur */}
          {messageErreur && (
            <div
              role="alert"
              className="mb-5 px-4 py-3 bg-rouge-fond text-rouge-sobre text-sm font-inter rounded-btn"
            >
              {messageErreur}
            </div>
          )}

          <form action={login} className="space-y-4">
            {/* Email */}
            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="block text-sm font-medium font-inter text-charbon"
              >
                Adresse email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="w-full px-3 py-2.5 text-sm font-inter text-charbon bg-white border border-beige-clair rounded-btn focus:outline-none focus:ring-2 focus:ring-beige-dore focus:border-transparent placeholder:text-gris-chaud"
                placeholder="admin@maisonsabathe.fr"
              />
            </div>

            {/* Mot de passe */}
            <div className="space-y-1.5">
              <label
                htmlFor="password"
                className="block text-sm font-medium font-inter text-charbon"
              >
                Mot de passe
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="w-full px-3 py-2.5 text-sm font-inter text-charbon bg-white border border-beige-clair rounded-btn focus:outline-none focus:ring-2 focus:ring-beige-dore focus:border-transparent"
              />
            </div>

            {/* Bouton */}
            <button
              type="submit"
              className="btn-primary w-full mt-2"
            >
              Se connecter
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

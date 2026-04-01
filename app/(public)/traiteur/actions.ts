'use server'

export type ContactTraiteurState =
  | { status: 'idle' }
  | { status: 'success' }
  | { status: 'error'; message: string }

export async function submitContactTraiteur(
  _prev: ContactTraiteurState,
  formData: FormData,
): Promise<ContactTraiteurState> {
  // TODO : brancher l'envoi email (Resend) + stockage admin (Supabase)
  // Validation Zod à ajouter ici avant l'envoi

  const nom = formData.get('nom')?.toString().trim()
  const prenom = formData.get('prenom')?.toString().trim()
  const email = formData.get('email')?.toString().trim()
  const telephone = formData.get('telephone')?.toString().trim()

  if (!nom || !prenom || !email || !telephone) {
    return { status: 'error', message: 'Veuillez remplir tous les champs obligatoires.' }
  }

  // Placeholder — à remplacer par logique réelle
  return { status: 'success' }
}

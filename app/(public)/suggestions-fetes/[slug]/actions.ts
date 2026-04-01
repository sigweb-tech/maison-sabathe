'use server'

export type ContactSuggestionsState =
  | { status: 'idle' }
  | { status: 'success'; message: string }
  | { status: 'error'; message: string }

export async function submitContactSuggestions(
  _prev: ContactSuggestionsState,
  formData: FormData,
): Promise<ContactSuggestionsState> {
  // TODO : validation Zod + stockage Supabase + envoi email Resend

  const nom = formData.get('nom')?.toString().trim()
  const prenom = formData.get('prenom')?.toString().trim()
  const email = formData.get('email')?.toString().trim()
  const telephone = formData.get('telephone')?.toString().trim()

  if (!nom || !prenom || !email || !telephone) {
    return { status: 'error', message: 'Veuillez remplir tous les champs obligatoires.' }
  }

  // Placeholder — à remplacer par logique réelle
  return {
    status: 'success',
    message: 'Votre demande a bien été envoyée. Nous vous recontacterons prochainement.',
  }
}

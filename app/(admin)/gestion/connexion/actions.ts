'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'
import { createClient, createAdminClient } from '@/lib/supabase/server'
import type { Tables } from '@/types/database'

const loginSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(1, 'Mot de passe requis'),
})

export async function login(formData: FormData) {
  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  })

  if (!parsed.success) {
    redirect('/gestion/connexion?erreur=champs-invalides')
  }

  const supabase = createClient()

  const { error: authError } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  })

  if (authError) {
    redirect('/gestion/connexion?erreur=identifiants-incorrects')
  }

  // Récupération de l'utilisateur après connexion réussie
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/gestion/connexion?erreur=identifiants-incorrects')
  }

  // Vérification que le compte admin est actif dans admin_users
  // createAdminClient() bypass le RLS (service role)
  const adminSupabase = createAdminClient()
  const { data } = await adminSupabase
    .from('admin_users')
    .select('actif')
    .eq('auth_user_id', user.id)
    .single()

  const adminProfile: Pick<Tables<'admin_users'>, 'actif'> | null = data

  if (!adminProfile?.actif) {
    // Déconnexion immédiate si le compte est désactivé ou inexistant
    await supabase.auth.signOut()
    redirect('/gestion/connexion?erreur=acces-refuse')
  }

  // Mise à jour de la date de dernière connexion (non bloquant)
  try {
    await adminSupabase
      .from('admin_users')
      .update({ last_login: new Date().toISOString() })
      .eq('auth_user_id', user.id)
  } catch {
    // Non critique — on ne bloque pas la connexion si cette mise à jour échoue
  }

  redirect('/gestion')
}

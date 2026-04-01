export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      admin_users: {
        Row: {
          actif: boolean
          auth_user_id: string
          created_at: string
          id: string
          last_login: string | null
          nom: string | null
          updated_at: string
        }
        Insert: {
          actif?: boolean
          auth_user_id: string
          created_at?: string
          id?: string
          last_login?: string | null
          nom?: string | null
          updated_at?: string
        }
        Update: {
          actif?: boolean
          auth_user_id?: string
          created_at?: string
          id?: string
          last_login?: string | null
          nom?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_users_auth_user_id_fkey"
            columns: ["auth_user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          created_at: string
          deleted_at: string | null
          id: string
          image: string | null
          mise_en_avant: boolean
          mise_en_avant_ordre: number | null
          nom: string
          ordre: number
          phrase_accroche: string | null
          published: boolean
          slug: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          deleted_at?: string | null
          id?: string
          image?: string | null
          mise_en_avant?: boolean
          mise_en_avant_ordre?: number | null
          nom: string
          ordre?: number
          phrase_accroche?: string | null
          published?: boolean
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          id?: string
          image?: string | null
          mise_en_avant?: boolean
          mise_en_avant_ordre?: number | null
          nom?: string
          ordre?: number
          phrase_accroche?: string | null
          published?: boolean
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      commandes: {
        Row: {
          commentaire: string | null
          created_at: string
          date_retrait: string
          deleted_at: string | null
          email: string
          heure_retrait: string
          id: string
          nom: string
          numero: string
          prenom: string
          produits: Json
          sous_total: number
          statut: Database["public"]["Enums"]["statut_commande"]
          telephone: string
          total: number
          updated_at: string
          ville: string
        }
        Insert: {
          commentaire?: string | null
          created_at?: string
          date_retrait: string
          deleted_at?: string | null
          email: string
          heure_retrait: string
          id?: string
          nom: string
          numero: string
          prenom: string
          produits: Json
          sous_total: number
          statut?: Database["public"]["Enums"]["statut_commande"]
          telephone: string
          total: number
          updated_at?: string
          ville: string
        }
        Update: {
          commentaire?: string | null
          created_at?: string
          date_retrait?: string
          deleted_at?: string | null
          email?: string
          heure_retrait?: string
          id?: string
          nom?: string
          numero?: string
          prenom?: string
          produits?: Json
          sous_total?: number
          statut?: Database["public"]["Enums"]["statut_commande"]
          telephone?: string
          total?: number
          updated_at?: string
          ville?: string
        }
        Relationships: []
      }
      faq_items: {
        Row: {
          created_at: string
          deleted_at: string | null
          id: string
          ordre: number
          published: boolean
          question: string
          reponse: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          deleted_at?: string | null
          id?: string
          ordre?: number
          published?: boolean
          question: string
          reponse: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          id?: string
          ordre?: number
          published?: boolean
          question?: string
          reponse?: string
          updated_at?: string
        }
        Relationships: []
      }
      lots_flash: {
        Row: {
          caracteristiques: Json | null
          composition: string | null
          created_at: string
          date_expiration: string | null
          date_publication: string | null
          deleted_at: string | null
          description: string | null
          en_stock: boolean
          id: string
          images: Json | null
          informations: Json | null
          jour_semaine: Database["public"]["Enums"]["jour_flash"] | null
          nom: string
          options: Json | null
          phrase_accroche: string | null
          prix_max: number | null
          prix_min: number | null
          published: boolean
          slug: string
          updated_at: string
        }
        Insert: {
          caracteristiques?: Json | null
          composition?: string | null
          created_at?: string
          date_expiration?: string | null
          date_publication?: string | null
          deleted_at?: string | null
          description?: string | null
          en_stock?: boolean
          id?: string
          images?: Json | null
          informations?: Json | null
          jour_semaine?: Database["public"]["Enums"]["jour_flash"] | null
          nom: string
          options?: Json | null
          phrase_accroche?: string | null
          prix_max?: number | null
          prix_min?: number | null
          published?: boolean
          slug: string
          updated_at?: string
        }
        Update: {
          caracteristiques?: Json | null
          composition?: string | null
          created_at?: string
          date_expiration?: string | null
          date_publication?: string | null
          deleted_at?: string | null
          description?: string | null
          en_stock?: boolean
          id?: string
          images?: Json | null
          informations?: Json | null
          jour_semaine?: Database["public"]["Enums"]["jour_flash"] | null
          nom?: string
          options?: Json | null
          phrase_accroche?: string | null
          prix_max?: number | null
          prix_min?: number | null
          published?: boolean
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      programmation: {
        Row: {
          created_at: string
          date_debut: string
          date_fin: string
          deleted_at: string | null
          id: string
          lot_flash_id: string | null
          published: boolean
          type: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          date_debut: string
          date_fin: string
          deleted_at?: string | null
          id?: string
          lot_flash_id?: string | null
          published?: boolean
          type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          date_debut?: string
          date_fin?: string
          deleted_at?: string | null
          id?: string
          lot_flash_id?: string | null
          published?: boolean
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "programmation_lot_flash_id_fkey"
            columns: ["lot_flash_id"]
            isOneToOne: false
            referencedRelation: "lots_flash"
            referencedColumns: ["id"]
          },
        ]
      }
      lots_perennes: {
        Row: {
          caracteristiques: Json | null
          composition: string | null
          created_at: string
          deleted_at: string | null
          description: string | null
          en_stock: boolean
          id: string
          images: Json | null
          informations: Json | null
          mise_en_avant: boolean
          mise_en_avant_ordre: number | null
          nom: string
          options: Json | null
          ordre: number
          phrase_accroche: string | null
          prix_max: number | null
          prix_min: number | null
          published: boolean
          slug: string
          updated_at: string
        }
        Insert: {
          caracteristiques?: Json | null
          composition?: string | null
          created_at?: string
          deleted_at?: string | null
          description?: string | null
          en_stock?: boolean
          id?: string
          images?: Json | null
          informations?: Json | null
          mise_en_avant?: boolean
          mise_en_avant_ordre?: number | null
          nom: string
          options?: Json | null
          ordre?: number
          phrase_accroche?: string | null
          prix_max?: number | null
          prix_min?: number | null
          published?: boolean
          slug: string
          updated_at?: string
        }
        Update: {
          caracteristiques?: Json | null
          composition?: string | null
          created_at?: string
          deleted_at?: string | null
          description?: string | null
          en_stock?: boolean
          id?: string
          images?: Json | null
          informations?: Json | null
          mise_en_avant?: boolean
          mise_en_avant_ordre?: number | null
          nom?: string
          options?: Json | null
          ordre?: number
          phrase_accroche?: string | null
          prix_max?: number | null
          prix_min?: number | null
          published?: boolean
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      lots_saison: {
        Row: {
          caracteristiques: Json | null
          composition: string | null
          created_at: string
          date_debut: string | null
          date_fin: string | null
          deleted_at: string | null
          description: string | null
          en_stock: boolean
          id: string
          images: Json | null
          informations: Json | null
          nom: string
          options: Json | null
          ordre: number
          phrase_accroche: string | null
          prix_max: number | null
          prix_min: number | null
          published: boolean
          slug: string
          updated_at: string
        }
        Insert: {
          caracteristiques?: Json | null
          composition?: string | null
          created_at?: string
          date_debut?: string | null
          date_fin?: string | null
          deleted_at?: string | null
          description?: string | null
          en_stock?: boolean
          id?: string
          images?: Json | null
          informations?: Json | null
          nom: string
          options?: Json | null
          ordre?: number
          phrase_accroche?: string | null
          prix_max?: number | null
          prix_min?: number | null
          published?: boolean
          slug: string
          updated_at?: string
        }
        Update: {
          caracteristiques?: Json | null
          composition?: string | null
          created_at?: string
          date_debut?: string | null
          date_fin?: string | null
          deleted_at?: string | null
          description?: string | null
          en_stock?: boolean
          id?: string
          images?: Json | null
          informations?: Json | null
          nom?: string
          options?: Json | null
          ordre?: number
          phrase_accroche?: string | null
          prix_max?: number | null
          prix_min?: number | null
          published?: boolean
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      messages_contact: {
        Row: {
          commentaire: string | null
          created_at: string
          deleted_at: string | null
          email: string
          id: string
          lu: boolean
          nom: string
          prenom: string
          telephone: string
          type: Database["public"]["Enums"]["type_message"]
          updated_at: string
          ville: string
        }
        Insert: {
          commentaire?: string | null
          created_at?: string
          deleted_at?: string | null
          email: string
          id?: string
          lu?: boolean
          nom: string
          prenom: string
          telephone: string
          type: Database["public"]["Enums"]["type_message"]
          updated_at?: string
          ville: string
        }
        Update: {
          commentaire?: string | null
          created_at?: string
          deleted_at?: string | null
          email?: string
          id?: string
          lu?: boolean
          nom?: string
          prenom?: string
          telephone?: string
          type?: Database["public"]["Enums"]["type_message"]
          updated_at?: string
          ville?: string
        }
        Relationships: []
      }
      menus_du_moment: {
        Row: {
          accroche: string | null
          confirmation: string | null
          contenu: string | null
          created_at: string
          deleted_at: string | null
          id: string
          images: Json | null
          published: boolean
          slug: string
          titre: string
          updated_at: string
        }
        Insert: {
          accroche?: string | null
          confirmation?: string | null
          contenu?: string | null
          created_at?: string
          deleted_at?: string | null
          id?: string
          images?: Json | null
          published?: boolean
          slug?: string
          titre: string
          updated_at?: string
        }
        Update: {
          accroche?: string | null
          confirmation?: string | null
          contenu?: string | null
          created_at?: string
          deleted_at?: string | null
          id?: string
          images?: Json | null
          published?: boolean
          slug?: string
          titre?: string
          updated_at?: string
        }
        Relationships: []
      }
      parametres: {
        Row: {
          cle: string
          id: string
          updated_at: string
          valeur: string
        }
        Insert: {
          cle: string
          id?: string
          updated_at?: string
          valeur: string
        }
        Update: {
          cle?: string
          id?: string
          updated_at?: string
          valeur?: string
        }
        Relationships: []
      }
      partenaires: {
        Row: {
          created_at: string
          deleted_at: string | null
          description: string | null
          id: string
          image: string | null
          lien: string | null
          nom: string
          ordre: number
          published: boolean
          updated_at: string
        }
        Insert: {
          created_at?: string
          deleted_at?: string | null
          description?: string | null
          id?: string
          image?: string | null
          lien?: string | null
          nom: string
          ordre?: number
          published?: boolean
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          description?: string | null
          id?: string
          image?: string | null
          lien?: string | null
          nom?: string
          ordre?: number
          published?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      produits: {
        Row: {
          caracteristiques: Json | null
          categorie_id: string
          created_at: string
          deleted_at: string | null
          description: string | null
          en_stock: boolean
          id: string
          image: string | null
          informations: Json | null
          nom: string
          options: Json | null
          ordre: number
          phrase_accroche: string | null
          prix_max: number | null
          prix_min: number | null
          published: boolean
          slug: string
          type_prix: string
          updated_at: string
        }
        Insert: {
          caracteristiques?: Json | null
          categorie_id: string
          created_at?: string
          deleted_at?: string | null
          description?: string | null
          en_stock?: boolean
          id?: string
          image?: string | null
          informations?: Json | null
          nom: string
          options?: Json | null
          ordre?: number
          phrase_accroche?: string | null
          prix_max?: number | null
          prix_min?: number | null
          published?: boolean
          slug: string
          type_prix?: string
          updated_at?: string
        }
        Update: {
          caracteristiques?: Json | null
          categorie_id?: string
          created_at?: string
          deleted_at?: string | null
          description?: string | null
          en_stock?: boolean
          id?: string
          image?: string | null
          informations?: Json | null
          nom?: string
          options?: Json | null
          ordre?: number
          phrase_accroche?: string | null
          prix_max?: number | null
          prix_min?: number | null
          published?: boolean
          slug?: string
          type_prix?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "produits_categorie_id_fkey"
            columns: ["categorie_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      produits_traiteur: {
        Row: {
          created_at: string
          deleted_at: string | null
          id: string
          image: string | null
          ordre: number
          prix: string | null
          published: boolean
          titre: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          deleted_at?: string | null
          id?: string
          image?: string | null
          ordre?: number
          prix?: string | null
          published?: boolean
          titre: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          id?: string
          image?: string | null
          ordre?: number
          prix?: string | null
          published?: boolean
          titre?: string
          updated_at?: string
        }
        Relationships: []
      }
      redirections: {
        Row: {
          ancienne_url: string
          created_at: string
          id: string
          nouvelle_url: string
        }
        Insert: {
          ancienne_url: string
          created_at?: string
          id?: string
          nouvelle_url: string
        }
        Update: {
          ancienne_url?: string
          created_at?: string
          id?: string
          nouvelle_url?: string
        }
        Relationships: []
      }
      suggestions_fetes: {
        Row: {
          accroche: string | null
          confirmation: string | null
          contenu: string | null
          created_at: string
          deleted_at: string | null
          id: string
          images: Json | null
          published: boolean
          slug: string
          titre: string
          updated_at: string
        }
        Insert: {
          accroche?: string | null
          confirmation?: string | null
          contenu?: string | null
          created_at?: string
          deleted_at?: string | null
          id?: string
          images?: Json | null
          published?: boolean
          slug?: string
          titre: string
          updated_at?: string
        }
        Update: {
          accroche?: string | null
          confirmation?: string | null
          contenu?: string | null
          created_at?: string
          deleted_at?: string | null
          id?: string
          images?: Json | null
          published?: boolean
          slug?: string
          titre?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      jour_flash: "MARDI" | "JEUDI"
      statut_commande: "NOUVELLE" | "CONFIRMEE" | "PRETE" | "RETIREE"
      type_message: "TRAITEUR" | "MENU_DU_MOMENT" | "SUGGESTIONS_FETES"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

// Alias pratique pour les types de galerie d'images
export type ImageGalerie = { url: string; legende: string }

// Types métier partagés entre produits et lots
export type Caracteristique = { label: string; valeur: string }
export type SousOption = { label: string; prix?: number | null }
export type OptionProduit = { label: string; sousOptions: SousOption[] }
export type TypePrix = 'fixe' | 'a_partir_de' | 'fourchette'

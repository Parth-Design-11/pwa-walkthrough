export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      brands: {
        Row: {
          category: string | null
          created_at: string
          enterprise_id: string
          id: string
          logo_url: string | null
          name: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          enterprise_id: string
          id?: string
          logo_url?: string | null
          name: string
        }
        Update: {
          category?: string | null
          created_at?: string
          enterprise_id?: string
          id?: string
          logo_url?: string | null
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "brands_enterprise_id_fkey"
            columns: ["enterprise_id"]
            isOneToOne: false
            referencedRelation: "enterprises"
            referencedColumns: ["id"]
          },
        ]
      }
      consent_events: {
        Row: {
          brand_name: string
          channels: string[] | null
          created_at: string
          error_message: string | null
          event_type: string
          id: string
          lob_id: string | null
          lob_name: string
          phone_number: string
          processed: boolean | null
        }
        Insert: {
          brand_name: string
          channels?: string[] | null
          created_at?: string
          error_message?: string | null
          event_type: string
          id?: string
          lob_id?: string | null
          lob_name: string
          phone_number: string
          processed?: boolean | null
        }
        Update: {
          brand_name?: string
          channels?: string[] | null
          created_at?: string
          error_message?: string | null
          event_type?: string
          id?: string
          lob_id?: string | null
          lob_name?: string
          phone_number?: string
          processed?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "consent_events_lob_id_fkey"
            columns: ["lob_id"]
            isOneToOne: false
            referencedRelation: "lobs"
            referencedColumns: ["id"]
          },
        ]
      }
      consent_records: {
        Row: {
          collection_date: string | null
          communication_type: string | null
          created_at: string
          error_details: string | null
          id: string
          language: string | null
          migration_id: string
          phone_number: string
          sms_sent: boolean | null
          sms_sent_at: string | null
          status: string
          validity_date: string | null
        }
        Insert: {
          collection_date?: string | null
          communication_type?: string | null
          created_at?: string
          error_details?: string | null
          id?: string
          language?: string | null
          migration_id: string
          phone_number: string
          sms_sent?: boolean | null
          sms_sent_at?: string | null
          status?: string
          validity_date?: string | null
        }
        Update: {
          collection_date?: string | null
          communication_type?: string | null
          created_at?: string
          error_details?: string | null
          id?: string
          language?: string | null
          migration_id?: string
          phone_number?: string
          sms_sent?: boolean | null
          sms_sent_at?: string | null
          status?: string
          validity_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "consent_records_migration_id_fkey"
            columns: ["migration_id"]
            isOneToOne: false
            referencedRelation: "migrations"
            referencedColumns: ["id"]
          },
        ]
      }
      enterprises: {
        Row: {
          context_info: string | null
          created_at: string
          id: string
          industry: string
          logo_url: string | null
          name: string
          tags: Json | null
        }
        Insert: {
          context_info?: string | null
          created_at?: string
          id?: string
          industry: string
          logo_url?: string | null
          name: string
          tags?: Json | null
        }
        Update: {
          context_info?: string | null
          created_at?: string
          id?: string
          industry?: string
          logo_url?: string | null
          name?: string
          tags?: Json | null
        }
        Relationships: []
      }
      lobs: {
        Row: {
          available_channels: string[] | null
          brand_id: string
          created_at: string
          id: string
          logo_url: string | null
          name: string
          perks: string[] | null
        }
        Insert: {
          available_channels?: string[] | null
          brand_id: string
          created_at?: string
          id?: string
          logo_url?: string | null
          name: string
          perks?: string[] | null
        }
        Update: {
          available_channels?: string[] | null
          brand_id?: string
          created_at?: string
          id?: string
          logo_url?: string | null
          name?: string
          perks?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "lobs_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
        ]
      }
      migrations: {
        Row: {
          consent_hub_url: string | null
          created_at: string
          error_records: number | null
          file_name: string | null
          id: string
          sms_sent: boolean | null
          status: string
          total_records: number | null
          updated_at: string
          valid_records: number | null
        }
        Insert: {
          consent_hub_url?: string | null
          created_at?: string
          error_records?: number | null
          file_name?: string | null
          id?: string
          sms_sent?: boolean | null
          status?: string
          total_records?: number | null
          updated_at?: string
          valid_records?: number | null
        }
        Update: {
          consent_hub_url?: string | null
          created_at?: string
          error_records?: number | null
          file_name?: string | null
          id?: string
          sms_sent?: boolean | null
          status?: string
          total_records?: number | null
          updated_at?: string
          valid_records?: number | null
        }
        Relationships: []
      }
      user_consents: {
        Row: {
          consent_date: string | null
          consent_enabled: boolean
          created_at: string
          id: string
          lob_id: string
          phone_number: string
          preferred_channels: string[] | null
          updated_at: string
          valid_till: string | null
        }
        Insert: {
          consent_date?: string | null
          consent_enabled?: boolean
          created_at?: string
          id?: string
          lob_id: string
          phone_number: string
          preferred_channels?: string[] | null
          updated_at?: string
          valid_till?: string | null
        }
        Update: {
          consent_date?: string | null
          consent_enabled?: boolean
          created_at?: string
          id?: string
          lob_id?: string
          phone_number?: string
          preferred_channels?: string[] | null
          updated_at?: string
          valid_till?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_consents_lob_id_fkey"
            columns: ["lob_id"]
            isOneToOne: false
            referencedRelation: "lobs"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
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
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const

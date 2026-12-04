export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Permite que createClient infira as opções corretas automaticamente,
  // sem precisar informar createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY).
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      calibrations: {
        Row: {
          ambient_temperature: string
          certificate_number: string
          client: string
          company: string
          created_at: string
          execution_date: string
          humidity: string
          id: string
          instrument_id: string
          max_error: number
          observations: string
          points: NonNullable<Json>
          procedure: string
          result: string
          snapshot: NonNullable<Json>
          standard: string
          technician: string
          traceability: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ambient_temperature?: string
          certificate_number: string
          client?: string
          company?: string
          created_at?: string
          execution_date: string
          humidity?: string
          id?: string
          instrument_id: string
          max_error?: number
          observations?: string
          points: NonNullable<Json>
          procedure: string
          result?: string
          snapshot: NonNullable<Json>
          standard: string
          technician: string
          traceability?: string
          user_id?: string
        }
        Update: {
          ambient_temperature?: string
          certificate_number?: string
          client?: string
          company?: string
          created_at?: string
          execution_date?: string
          humidity?: string
          id?: string
          instrument_id?: string
          max_error?: number
          observations?: string
          points?: NonNullable<Json>
          procedure?: string
          result?: string
          snapshot?: NonNullable<Json>
          standard?: string
          technician?: string
          traceability?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "calibrations_instrument_id_user_id_fkey"
            columns: ["instrument_id", "user_id"]
            isOneToOne: false
            referencedRelation: "instruments"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      instruments: {
        Row: {
          area: string
          created_at: string
          description: string
          frequency_months: number
          id: string
          last_calibration: string | null
          last_result: string | null
          location: string
          manufacturer: string
          model: string
          next_calibration: string | null
          output_signal: string
          range_max: number
          range_min: number
          serial_number: string
          tag: string
          technician: string
          tolerance: number
          unit: string
          user_id: string
          variable: string
        }
        ComputedFields: never
        Insert: {
          area: string
          created_at?: string
          description: string
          frequency_months?: number
          id?: string
          last_calibration?: string | null
          last_result?: string | null
          location?: string
          manufacturer?: string
          model?: string
          next_calibration?: string | null
          output_signal?: string
          range_max: number
          range_min: number
          serial_number?: string
          tag: string
          technician?: string
          tolerance: number
          unit: string
          user_id?: string
          variable: string
        }
        Update: {
          area?: string
          created_at?: string
          description?: string
          frequency_months?: number
          id?: string
          last_calibration?: string | null
          last_result?: string | null
          location?: string
          manufacturer?: string
          model?: string
          next_calibration?: string | null
          output_signal?: string
          range_max?: number
          range_min?: number
          serial_number?: string
          tag?: string
          technician?: string
          tolerance?: number
          unit?: string
          user_id?: string
          variable?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string
          company: string
          display_name: string
          id: string
          job_title: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string
          company?: string
          display_name?: string
          id: string
          job_title?: string
        }
        Update: {
          avatar_url?: string
          company?: string
          display_name?: string
          id?: string
          job_title?: string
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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

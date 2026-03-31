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
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      assignments: {
        Row: {
          accepted_at: string | null
          cancellation_reason: string | null
          cancelled_at: string | null
          completed_at: string | null
          created_at: string
          feedback: Json | null
          id: string
          match_score: number
          project_id: string
          started_at: string | null
          status: string
          volunteer_id: string
        }
        Insert: {
          accepted_at?: string | null
          cancellation_reason?: string | null
          cancelled_at?: string | null
          completed_at?: string | null
          created_at?: string
          feedback?: Json | null
          id?: string
          match_score: number
          project_id: string
          started_at?: string | null
          status?: string
          volunteer_id: string
        }
        Update: {
          accepted_at?: string | null
          cancellation_reason?: string | null
          cancelled_at?: string | null
          completed_at?: string | null
          created_at?: string
          feedback?: Json | null
          id?: string
          match_score?: number
          project_id?: string
          started_at?: string | null
          status?: string
          volunteer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignments_volunteer_id_fkey"
            columns: ["volunteer_id"]
            isOneToOne: false
            referencedRelation: "volunteer_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      cefr_level_history: {
        Row: {
          changed_at: string
          id: string
          new_level: string
          previous_level: string
          volunteer_id: string
        }
        Insert: {
          changed_at?: string
          id?: string
          new_level: string
          previous_level: string
          volunteer_id: string
        }
        Update: {
          changed_at?: string
          id?: string
          new_level?: string
          previous_level?: string
          volunteer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cefr_level_history_volunteer_id_fkey"
            columns: ["volunteer_id"]
            isOneToOne: false
            referencedRelation: "volunteer_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      contextual_phrases: {
        Row: {
          context: string
          difficulty: string
          french: string
          id: string
          project_type: string
          translation: string
        }
        Insert: {
          context?: string
          difficulty: string
          french: string
          id?: string
          project_type: string
          translation: string
        }
        Update: {
          context?: string
          difficulty?: string
          french?: string
          id?: string
          project_type?: string
          translation?: string
        }
        Relationships: []
      }
      nonprofit_profiles: {
        Row: {
          active_projects: number
          business_name: string
          created_at: string
          description: string
          location: Json
          organization_type: string
          total_volunteers_engaged: number
          updated_at: string
          user_id: string
          verification_status: string
          website: string
        }
        Insert: {
          active_projects?: number
          business_name: string
          created_at?: string
          description: string
          location: Json
          organization_type: string
          total_volunteers_engaged?: number
          updated_at?: string
          user_id: string
          verification_status?: string
          website: string
        }
        Update: {
          active_projects?: number
          business_name?: string
          created_at?: string
          description?: string
          location?: Json
          organization_type?: string
          total_volunteers_engaged?: number
          updated_at?: string
          user_id?: string
          verification_status?: string
          website?: string
        }
        Relationships: [
          {
            foreignKeyName: "nonprofit_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      progress_records: {
        Row: {
          assessment_scores: Json
          cefr_level: string
          conversation_quality_avg: number | null
          id: string
          projects_completed: number
          recorded_at: string
          total_session_hours: number
          vocabulary_count: number
          volunteer_id: string
        }
        Insert: {
          assessment_scores?: Json
          cefr_level: string
          conversation_quality_avg?: number | null
          id?: string
          projects_completed?: number
          recorded_at?: string
          total_session_hours?: number
          vocabulary_count?: number
          volunteer_id: string
        }
        Update: {
          assessment_scores?: Json
          cefr_level?: string
          conversation_quality_avg?: number | null
          id?: string
          projects_completed?: number
          recorded_at?: string
          total_session_hours?: number
          vocabulary_count?: number
          volunteer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "progress_records_volunteer_id_fkey"
            columns: ["volunteer_id"]
            isOneToOne: false
            referencedRelation: "volunteer_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      projects: {
        Row: {
          created_at: string
          current_volunteers: number
          description: string
          duration: number
          end_date: string
          id: string
          location: Json
          max_volunteers: number
          nonprofit_id: string
          preparation_materials: Json
          required_language_level: string
          required_skills: Json
          schedule: Json
          scope: string
          start_date: string
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          current_volunteers?: number
          description: string
          duration: number
          end_date: string
          id?: string
          location: Json
          max_volunteers: number
          nonprofit_id: string
          preparation_materials?: Json
          required_language_level: string
          required_skills?: Json
          schedule: Json
          scope: string
          start_date: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          current_volunteers?: number
          description?: string
          duration?: number
          end_date?: string
          id?: string
          location?: Json
          max_volunteers?: number
          nonprofit_id?: string
          preparation_materials?: Json
          required_language_level?: string
          required_skills?: Json
          schedule?: Json
          scope?: string
          start_date?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_nonprofit_id_fkey"
            columns: ["nonprofit_id"]
            isOneToOne: false
            referencedRelation: "nonprofit_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      session_activities: {
        Row: {
          conversation_quality: number | null
          duration: number
          id: string
          project_id: string
          recorded_at: string
          vocabulary_learned: string[]
          volunteer_id: string
        }
        Insert: {
          conversation_quality?: number | null
          duration: number
          id?: string
          project_id: string
          recorded_at?: string
          vocabulary_learned?: string[]
          volunteer_id: string
        }
        Update: {
          conversation_quality?: number | null
          duration?: number
          id?: string
          project_id?: string
          recorded_at?: string
          vocabulary_learned?: string[]
          volunteer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_activities_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_activities_volunteer_id_fkey"
            columns: ["volunteer_id"]
            isOneToOne: false
            referencedRelation: "volunteer_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      translation_usage: {
        Row: {
          id: string
          original_text: string
          source_lang: string
          target_lang: string
          translated_text: string
          used_at: string
          volunteer_id: string
        }
        Insert: {
          id?: string
          original_text: string
          source_lang: string
          target_lang: string
          translated_text: string
          used_at?: string
          volunteer_id: string
        }
        Update: {
          id?: string
          original_text?: string
          source_lang?: string
          target_lang?: string
          translated_text?: string
          used_at?: string
          volunteer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "translation_usage_volunteer_id_fkey"
            columns: ["volunteer_id"]
            isOneToOne: false
            referencedRelation: "volunteer_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_profiles: {
        Row: {
          created_at: string
          id: string
          last_login_at: string | null
          subscription_tier: string
          user_type: string
        }
        Insert: {
          created_at?: string
          id: string
          last_login_at?: string | null
          subscription_tier?: string
          user_type: string
        }
        Update: {
          created_at?: string
          id?: string
          last_login_at?: string | null
          subscription_tier?: string
          user_type?: string
        }
        Relationships: []
      }
      vocabulary_progress: {
        Row: {
          added_at: string
          context: string
          id: string
          last_practiced_at: string
          mastery_level: number
          times_encountered: number
          translation: string
          volunteer_id: string
          word: string
        }
        Insert: {
          added_at?: string
          context?: string
          id?: string
          last_practiced_at?: string
          mastery_level?: number
          times_encountered?: number
          translation: string
          volunteer_id: string
          word: string
        }
        Update: {
          added_at?: string
          context?: string
          id?: string
          last_practiced_at?: string
          mastery_level?: number
          times_encountered?: number
          translation?: string
          volunteer_id?: string
          word?: string
        }
        Relationships: [
          {
            foreignKeyName: "vocabulary_progress_volunteer_id_fkey"
            columns: ["volunteer_id"]
            isOneToOne: false
            referencedRelation: "volunteer_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      volunteer_profiles: {
        Row: {
          age: number
          availability: Json
          bio: string
          completed_projects: number
          created_at: string
          french_level: string
          location: Json
          name: string
          other_languages: string[]
          skills: Json
          total_hours: number
          updated_at: string
          user_id: string
        }
        Insert: {
          age: number
          availability: Json
          bio?: string
          completed_projects?: number
          created_at?: string
          french_level: string
          location: Json
          name: string
          other_languages?: string[]
          skills?: Json
          total_hours?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          age?: number
          availability?: Json
          bio?: string
          completed_projects?: number
          created_at?: string
          french_level?: string
          location?: Json
          name?: string
          other_languages?: string[]
          skills?: Json
          total_hours?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "volunteer_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_profiles"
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const

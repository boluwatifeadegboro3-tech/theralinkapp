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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      agenda_templates: {
        Row: {
          agenda_steps: Json
          agenda_title: string
          created_at: string | null
          guided_exercise: string | null
          id: string
          moderator_prompts: Json | null
          objective: string
          phase: string
          red_flags_to_watch: Json | null
          topic_category: string
        }
        Insert: {
          agenda_steps?: Json
          agenda_title: string
          created_at?: string | null
          guided_exercise?: string | null
          id?: string
          moderator_prompts?: Json | null
          objective: string
          phase?: string
          red_flags_to_watch?: Json | null
          topic_category: string
        }
        Update: {
          agenda_steps?: Json
          agenda_title?: string
          created_at?: string | null
          guided_exercise?: string | null
          id?: string
          moderator_prompts?: Json | null
          objective?: string
          phase?: string
          red_flags_to_watch?: Json | null
          topic_category?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          accessed_at: string | null
          details: Json | null
          id: string
          operation: string
          record_id: string | null
          table_name: string
          user_id: string | null
        }
        Insert: {
          accessed_at?: string | null
          details?: Json | null
          id?: string
          operation: string
          record_id?: string | null
          table_name: string
          user_id?: string | null
        }
        Update: {
          accessed_at?: string | null
          details?: Json | null
          id?: string
          operation?: string
          record_id?: string | null
          table_name?: string
          user_id?: string | null
        }
        Relationships: []
      }
      check_ins: {
        Row: {
          created_at: string | null
          feeling_tags: string[] | null
          id: string
          mood_int: number
          reflection_text: string | null
          stress_int: number
          user_id: string
        }
        Insert: {
          created_at?: string | null
          feeling_tags?: string[] | null
          id?: string
          mood_int: number
          reflection_text?: string | null
          stress_int: number
          user_id: string
        }
        Update: {
          created_at?: string | null
          feeling_tags?: string[] | null
          id?: string
          mood_int?: number
          reflection_text?: string | null
          stress_int?: number
          user_id?: string
        }
        Relationships: []
      }
      circle_members: {
        Row: {
          circle_id: string
          id: string
          joined_at: string | null
          status: Database["public"]["Enums"]["circle_member_status"] | null
          user_id: string
        }
        Insert: {
          circle_id: string
          id?: string
          joined_at?: string | null
          status?: Database["public"]["Enums"]["circle_member_status"] | null
          user_id: string
        }
        Update: {
          circle_id?: string
          id?: string
          joined_at?: string | null
          status?: Database["public"]["Enums"]["circle_member_status"] | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "circle_members_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles"
            referencedColumns: ["id"]
          },
        ]
      }
      circle_waitlist_invites: {
        Row: {
          circle_id: string
          created_at: string | null
          expires_at: string | null
          id: string
          invited_at: string | null
          status: string | null
          user_id: string
        }
        Insert: {
          circle_id: string
          created_at?: string | null
          expires_at?: string | null
          id?: string
          invited_at?: string | null
          status?: string | null
          user_id: string
        }
        Update: {
          circle_id?: string
          created_at?: string | null
          expires_at?: string | null
          id?: string
          invited_at?: string | null
          status?: string | null
          user_id?: string
        }
        Relationships: []
      }
      circles: {
        Row: {
          agenda_template_id: string | null
          circle_label: string | null
          created_at: string | null
          day_of_week: number | null
          description: string | null
          id: string
          max_size: number | null
          meeting_link: string | null
          moderator_user_id: string | null
          schedule_text: string | null
          start_time: string | null
          timezone: string | null
          title: string
          topic: string
        }
        Insert: {
          agenda_template_id?: string | null
          circle_label?: string | null
          created_at?: string | null
          day_of_week?: number | null
          description?: string | null
          id?: string
          max_size?: number | null
          meeting_link?: string | null
          moderator_user_id?: string | null
          schedule_text?: string | null
          start_time?: string | null
          timezone?: string | null
          title: string
          topic: string
        }
        Update: {
          agenda_template_id?: string | null
          circle_label?: string | null
          created_at?: string | null
          day_of_week?: number | null
          description?: string | null
          id?: string
          max_size?: number | null
          meeting_link?: string | null
          moderator_user_id?: string | null
          schedule_text?: string | null
          start_time?: string | null
          timezone?: string | null
          title?: string
          topic?: string
        }
        Relationships: [
          {
            foreignKeyName: "circles_agenda_template_id_fkey"
            columns: ["agenda_template_id"]
            isOneToOne: false
            referencedRelation: "agenda_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      moderation_logs: {
        Row: {
          circle_id: string | null
          created_at: string | null
          id: string
          incident_type: Database["public"]["Enums"]["incident_type"]
          moderator_user_id: string | null
          notes: string | null
          reporter_user_id: string | null
          user_id: string | null
        }
        Insert: {
          circle_id?: string | null
          created_at?: string | null
          id?: string
          incident_type: Database["public"]["Enums"]["incident_type"]
          moderator_user_id?: string | null
          notes?: string | null
          reporter_user_id?: string | null
          user_id?: string | null
        }
        Update: {
          circle_id?: string | null
          created_at?: string | null
          id?: string
          incident_type?: Database["public"]["Enums"]["incident_type"]
          moderator_user_id?: string | null
          notes?: string | null
          reporter_user_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "moderation_logs_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles"
            referencedColumns: ["id"]
          },
        ]
      }
      module_completions: {
        Row: {
          completed_at: string | null
          id: string
          module_id: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          id?: string
          module_id: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          id?: string
          module_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "module_completions_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
        ]
      }
      module_feedback: {
        Row: {
          capacity_level: string | null
          created_at: string | null
          id: string
          module_id: string
          response: string
          user_id: string
        }
        Insert: {
          capacity_level?: string | null
          created_at?: string | null
          id?: string
          module_id: string
          response: string
          user_id: string
        }
        Update: {
          capacity_level?: string | null
          created_at?: string | null
          id?: string
          module_id?: string
          response?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "module_feedback_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
        ]
      }
      modules: {
        Row: {
          content_text: string | null
          created_at: string | null
          exercise_text: string | null
          id: string
          low_energy_option: string | null
          minimum_viable_action: string | null
          order_index: number
          status: Database["public"]["Enums"]["module_status"] | null
          supports_silent_mode: boolean | null
          time_anchor: string | null
          title: string
          track_id: string
        }
        Insert: {
          content_text?: string | null
          created_at?: string | null
          exercise_text?: string | null
          id?: string
          low_energy_option?: string | null
          minimum_viable_action?: string | null
          order_index: number
          status?: Database["public"]["Enums"]["module_status"] | null
          supports_silent_mode?: boolean | null
          time_anchor?: string | null
          title: string
          track_id: string
        }
        Update: {
          content_text?: string | null
          created_at?: string | null
          exercise_text?: string | null
          id?: string
          low_energy_option?: string | null
          minimum_viable_action?: string | null
          order_index?: number
          status?: Database["public"]["Enums"]["module_status"] | null
          supports_silent_mode?: boolean | null
          time_anchor?: string | null
          title?: string
          track_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "modules_track_id_fkey"
            columns: ["track_id"]
            isOneToOne: false
            referencedRelation: "tracks"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          country: string | null
          created_at: string | null
          eligibility_confirmed: boolean | null
          email: string
          id: string
          nickname: string | null
          onboarding_completed: boolean | null
          strikes_count: number | null
          timezone: string | null
        }
        Insert: {
          country?: string | null
          created_at?: string | null
          eligibility_confirmed?: boolean | null
          email: string
          id: string
          nickname?: string | null
          onboarding_completed?: boolean | null
          strikes_count?: number | null
          timezone?: string | null
        }
        Update: {
          country?: string | null
          created_at?: string | null
          eligibility_confirmed?: boolean | null
          email?: string
          id?: string
          nickname?: string | null
          onboarding_completed?: boolean | null
          strikes_count?: number | null
          timezone?: string | null
        }
        Relationships: []
      }
      resources: {
        Row: {
          country: string | null
          created_at: string | null
          description: string | null
          id: string
          is_global: boolean | null
          phone: string | null
          title: string
          url: string | null
        }
        Insert: {
          country?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_global?: boolean | null
          phone?: string | null
          title: string
          url?: string | null
        }
        Update: {
          country?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_global?: boolean | null
          phone?: string | null
          title?: string
          url?: string | null
        }
        Relationships: []
      }
      risk_flags: {
        Row: {
          checkin_id: string | null
          created_at: string | null
          id: string
          reason: string
          resolved: boolean | null
          user_id: string
        }
        Insert: {
          checkin_id?: string | null
          created_at?: string | null
          id?: string
          reason: string
          resolved?: boolean | null
          user_id: string
        }
        Update: {
          checkin_id?: string | null
          created_at?: string | null
          id?: string
          reason?: string
          resolved?: boolean | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "risk_flags_checkin_id_fkey"
            columns: ["checkin_id"]
            isOneToOne: false
            referencedRelation: "check_ins"
            referencedColumns: ["id"]
          },
        ]
      }
      tracks: {
        Row: {
          created_at: string | null
          description: string | null
          icon: string | null
          id: string
          name: string
          track_outcome_statement: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          name: string
          track_outcome_statement?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          name?: string
          track_outcome_statement?: string | null
        }
        Relationships: []
      }
      user_helpful_actions: {
        Row: {
          action_text: string
          created_at: string | null
          id: string
          module_id: string
          user_id: string
        }
        Insert: {
          action_text: string
          created_at?: string | null
          id?: string
          module_id: string
          user_id: string
        }
        Update: {
          action_text?: string
          created_at?: string | null
          id?: string
          module_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_helpful_actions_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
        ]
      }
      user_module_bookmarks: {
        Row: {
          created_at: string | null
          id: string
          module_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          module_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          module_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_module_bookmarks_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
        ]
      }
      user_preferences: {
        Row: {
          checkin_reminder_enabled: boolean | null
          checkin_reminder_time: string | null
          created_at: string | null
          default_capacity_level: string | null
          email_circle_reminders: boolean | null
          email_progress_milestones: boolean | null
          email_weekly_summary: boolean | null
          id: string
          theme: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          checkin_reminder_enabled?: boolean | null
          checkin_reminder_time?: string | null
          created_at?: string | null
          default_capacity_level?: string | null
          email_circle_reminders?: boolean | null
          email_progress_milestones?: boolean | null
          email_weekly_summary?: boolean | null
          id?: string
          theme?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          checkin_reminder_enabled?: boolean | null
          checkin_reminder_time?: string | null
          created_at?: string | null
          default_capacity_level?: string | null
          email_circle_reminders?: boolean | null
          email_progress_milestones?: boolean | null
          email_weekly_summary?: boolean | null
          id?: string
          theme?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_track_progress: {
        Row: {
          created_at: string | null
          id: string
          is_active: boolean | null
          last_active_at: string | null
          low_capacity_count: number | null
          negative_feedback_count: number | null
          pacing_mode: string | null
          skip_count: number | null
          track_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          last_active_at?: string | null
          low_capacity_count?: number | null
          negative_feedback_count?: number | null
          pacing_mode?: string | null
          skip_count?: number | null
          track_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          last_active_at?: string | null
          low_capacity_count?: number | null
          negative_feedback_count?: number | null
          pacing_mode?: string | null
          skip_count?: number | null
          track_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_track_progress_track_id_fkey"
            columns: ["track_id"]
            isOneToOne: false
            referencedRelation: "tracks"
            referencedColumns: ["id"]
          },
        ]
      }
      weekly_feedback: {
        Row: {
          created_at: string | null
          id: string
          response: Database["public"]["Enums"]["feedback_response"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          response: Database["public"]["Enums"]["feedback_response"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          response?: Database["public"]["Enums"]["feedback_response"]
          user_id?: string
        }
        Relationships: []
      }
      weekly_integration: {
        Row: {
          created_at: string | null
          id: string
          note: string | null
          source: string
          user_id: string
          week_of: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          note?: string | null
          source: string
          user_id: string
          week_of: string
        }
        Update: {
          created_at?: string | null
          id?: string
          note?: string | null
          source?: string
          user_id?: string
          week_of?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_circle_meeting_link: { Args: { _circle_id: string }; Returns: string }
      has_active_risk_flag: { Args: { _user_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_active_circle_member: {
        Args: { _circle_id: string; _user_id: string }
        Returns: boolean
      }
      is_circle_moderator: {
        Args: { _circle_id: string; _user_id: string }
        Returns: boolean
      }
      moderator_can_view_profile: {
        Args: { _moderator_id: string; _profile_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "user" | "moderator" | "admin"
      circle_member_status: "active" | "waitlist" | "removed"
      feedback_response: "yes" | "somewhat" | "no"
      incident_type:
        | "harassment"
        | "self_harm_language"
        | "medical_advice"
        | "boundary_violation"
        | "spam"
        | "other"
      module_status: "draft" | "published"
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
    Enums: {
      app_role: ["user", "moderator", "admin"],
      circle_member_status: ["active", "waitlist", "removed"],
      feedback_response: ["yes", "somewhat", "no"],
      incident_type: [
        "harassment",
        "self_harm_language",
        "medical_advice",
        "boundary_violation",
        "spam",
        "other",
      ],
      module_status: ["draft", "published"],
    },
  },
} as const

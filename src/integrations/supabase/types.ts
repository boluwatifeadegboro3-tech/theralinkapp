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
      accountability_partners: {
        Row: {
          connected_at: string | null
          created_at: string | null
          id: string
          initiated_by: string
          status: string
          user_a: string
          user_b: string
          visibility_settings: Json | null
        }
        ComputedFields: never
        Insert: {
          connected_at?: string | null
          created_at?: string | null
          id?: string
          initiated_by: string
          status?: string
          user_a: string
          user_b: string
          visibility_settings?: Json | null
        }
        Update: {
          connected_at?: string | null
          created_at?: string | null
          id?: string
          initiated_by?: string
          status?: string
          user_a?: string
          user_b?: string
          visibility_settings?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "accountability_partners_user_a_fkey"
            columns: ["user_a"]
            isOneToOne: false
            referencedRelation: "client_profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accountability_partners_user_a_fkey"
            columns: ["user_a"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accountability_partners_user_a_fkey"
            columns: ["user_a"]
            isOneToOne: false
            referencedRelation: "therapist_profiles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accountability_partners_user_b_fkey"
            columns: ["user_b"]
            isOneToOne: false
            referencedRelation: "client_profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accountability_partners_user_b_fkey"
            columns: ["user_b"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accountability_partners_user_b_fkey"
            columns: ["user_b"]
            isOneToOne: false
            referencedRelation: "therapist_profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      achievements: {
        Row: {
          category: string
          created_at: string | null
          description: string
          icon: string
          id: string
          name: string
          requirement_type: string
          requirement_value: number
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string | null
          description: string
          icon: string
          id?: string
          name: string
          requirement_type: string
          requirement_value: number
        }
        Update: {
          category?: string
          created_at?: string | null
          description?: string
          icon?: string
          id?: string
          name?: string
          requirement_type?: string
          requirement_value?: number
        }
        Relationships: []
      }
      action_completions: {
        Row: {
          action_source: string
          action_title: string
          checkin_id: string | null
          completed_at: string
          emotional_state_after: string[] | null
          emotional_state_before: string[]
          energy_before: number | null
          focus_area: string | null
          found_helpful: boolean | null
          id: string
          mood_before: number | null
          response_text: string | null
          route: string | null
          source_id: string | null
          stress_before: number | null
          updated_at: string
          user_id: string
          wellbeing_after: number | null
          wellbeing_before: number | null
        }
        ComputedFields: never
        Insert: {
          action_source: string
          action_title: string
          checkin_id?: string | null
          completed_at?: string
          emotional_state_after?: string[] | null
          emotional_state_before?: string[]
          energy_before?: number | null
          focus_area?: string | null
          found_helpful?: boolean | null
          id?: string
          mood_before?: number | null
          response_text?: string | null
          route?: string | null
          source_id?: string | null
          stress_before?: number | null
          updated_at?: string
          user_id: string
          wellbeing_after?: number | null
          wellbeing_before?: number | null
        }
        Update: {
          action_source?: string
          action_title?: string
          checkin_id?: string | null
          completed_at?: string
          emotional_state_after?: string[] | null
          emotional_state_before?: string[]
          energy_before?: number | null
          focus_area?: string | null
          found_helpful?: boolean | null
          id?: string
          mood_before?: number | null
          response_text?: string | null
          route?: string | null
          source_id?: string | null
          stress_before?: number | null
          updated_at?: string
          user_id?: string
          wellbeing_after?: number | null
          wellbeing_before?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "action_completions_checkin_id_fkey"
            columns: ["checkin_id"]
            isOneToOne: false
            referencedRelation: "check_ins"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "action_completions_checkin_id_fkey"
            columns: ["checkin_id"]
            isOneToOne: false
            referencedRelation: "therapist_shared_check_ins"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_settings: {
        Row: {
          admin_email: string
          cc_admin_on_session_requests: boolean
          id: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_email?: string
          cc_admin_on_session_requests?: boolean
          id?: boolean
          updated_at?: string
        }
        Update: {
          admin_email?: string
          cc_admin_on_session_requests?: boolean
          id?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      agenda_templates: {
        Row: {
          agenda_steps: NonNullable<Json>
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
        ComputedFields: never
        Insert: {
          agenda_steps?: NonNullable<Json>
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
          agenda_steps?: NonNullable<Json>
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
      ai_chat_usage: {
        Row: {
          created_at: string
          date: string
          id: string
          message_count: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date?: string
          id?: string
          message_count?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          date?: string
          id?: string
          message_count?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_insights: {
        Row: {
          acted_on: boolean | null
          confidence: number | null
          created_at: string | null
          dismissed: boolean | null
          expires_at: string | null
          id: string
          insight_data: NonNullable<Json>
          insight_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          acted_on?: boolean | null
          confidence?: number | null
          created_at?: string | null
          dismissed?: boolean | null
          expires_at?: string | null
          id?: string
          insight_data: NonNullable<Json>
          insight_type: string
          user_id: string
        }
        Update: {
          acted_on?: boolean | null
          confidence?: number | null
          created_at?: string | null
          dismissed?: boolean | null
          expires_at?: string | null
          id?: string
          insight_data?: NonNullable<Json>
          insight_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_insights_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "client_profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_insights_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_insights_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "therapist_profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      analytics_events: {
        Row: {
          anonymous_id: string | null
          created_at: string | null
          event_data: Json | null
          event_name: string
          id: string
          page_path: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          anonymous_id?: string | null
          created_at?: string | null
          event_data?: Json | null
          event_name: string
          id?: string
          page_path?: string | null
          user_id?: string | null
        }
        Update: {
          anonymous_id?: string | null
          created_at?: string | null
          event_data?: Json | null
          event_name?: string
          id?: string
          page_path?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      app_pause_state: {
        Row: {
          enabled: boolean
          key: string
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          key: string
        }
        Update: {
          enabled?: boolean
          key?: string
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
        ComputedFields: never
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
      brief_feedback: {
        Row: {
          answer: string
          brief_key: string
          client_id: string
          created_at: string
          id: string
          therapist_id: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          brief_key: string
          client_id: string
          created_at?: string
          id?: string
          therapist_id: string
        }
        Update: {
          answer?: string
          brief_key?: string
          client_id?: string
          created_at?: string
          id?: string
          therapist_id?: string
        }
        Relationships: []
      }
      burnout_assessments: {
        Row: {
          created_at: string | null
          id: string
          meaning_erosion_score: number
          overload_score: number
          primary_type: string | null
          recommendations: Json | null
          total_score: number
          under_recovery_score: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          meaning_erosion_score: number
          overload_score: number
          primary_type?: string | null
          recommendations?: Json | null
          total_score: number
          under_recovery_score: number
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          meaning_erosion_score?: number
          overload_score?: number
          primary_type?: string | null
          recommendations?: Json | null
          total_score?: number
          under_recovery_score?: number
          user_id?: string
        }
        Relationships: []
      }
      captured_moments: {
        Row: {
          audio_path: string | null
          audio_transcript: string | null
          created_at: string
          id: string
          is_shared_with_therapist: boolean
          keep_audio_forever: boolean
          kind: string
          source: string | null
          text: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          audio_path?: string | null
          audio_transcript?: string | null
          created_at?: string
          id?: string
          is_shared_with_therapist?: boolean
          keep_audio_forever?: boolean
          kind?: string
          source?: string | null
          text?: string | null
          user_id: string
        }
        Update: {
          audio_path?: string | null
          audio_transcript?: string | null
          created_at?: string
          id?: string
          is_shared_with_therapist?: boolean
          keep_audio_forever?: boolean
          kind?: string
          source?: string | null
          text?: string | null
          user_id?: string
        }
        Relationships: []
      }
      chat_conversations: {
        Row: {
          created_at: string
          id: string
          title: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          role: string
        }
        ComputedFields: never
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          role: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "chat_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      check_in_dimensions: {
        Row: {
          category: string
          check_in_id: string | null
          created_at: string
          data: NonNullable<Json>
          id: string
          source: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category: string
          check_in_id?: string | null
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          check_in_id?: string | null
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "check_in_dimensions_check_in_id_fkey"
            columns: ["check_in_id"]
            isOneToOne: false
            referencedRelation: "check_ins"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "check_in_dimensions_check_in_id_fkey"
            columns: ["check_in_id"]
            isOneToOne: false
            referencedRelation: "therapist_shared_check_ins"
            referencedColumns: ["id"]
          },
        ]
      }
      check_in_metadata: {
        Row: {
          age_range: string | null
          checkin_id: string
          created_at: string
          id: string
          region: string | null
          therapy_type: string | null
          track_focus: string | null
        }
        ComputedFields: never
        Insert: {
          age_range?: string | null
          checkin_id: string
          created_at?: string
          id?: string
          region?: string | null
          therapy_type?: string | null
          track_focus?: string | null
        }
        Update: {
          age_range?: string | null
          checkin_id?: string
          created_at?: string
          id?: string
          region?: string | null
          therapy_type?: string | null
          track_focus?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "check_in_metadata_checkin_id_fkey"
            columns: ["checkin_id"]
            isOneToOne: true
            referencedRelation: "check_ins"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "check_in_metadata_checkin_id_fkey"
            columns: ["checkin_id"]
            isOneToOne: true
            referencedRelation: "therapist_shared_check_ins"
            referencedColumns: ["id"]
          },
        ]
      }
      check_in_themes: {
        Row: {
          check_in_id: string
          created_at: string
          id: string
          theme: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          check_in_id: string
          created_at?: string
          id?: string
          theme: string
          user_id: string
        }
        Update: {
          check_in_id?: string
          created_at?: string
          id?: string
          theme?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "check_in_themes_check_in_id_fkey"
            columns: ["check_in_id"]
            isOneToOne: false
            referencedRelation: "check_ins"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "check_in_themes_check_in_id_fkey"
            columns: ["check_in_id"]
            isOneToOne: false
            referencedRelation: "therapist_shared_check_ins"
            referencedColumns: ["id"]
          },
        ]
      }
      check_ins: {
        Row: {
          additional_notes: Json | null
          audio_path: string | null
          audio_transcript: string | null
          body_location: string[] | null
          body_zones: string[] | null
          carrying_tag: string | null
          carrying_tag_source: string | null
          created_at: string | null
          dimensions_version: number
          energy_level_int: number | null
          entry_type: string
          feeling_tags: string[] | null
          free_text: string | null
          helped_response: string | null
          id: string
          is_demo: boolean
          is_shared_with_therapist: boolean
          keep_audio_forever: boolean
          migration_batch: string | null
          mode: string
          moment_type: string | null
          mood_int: number | null
          mood_word_custom: string | null
          mood_words: string[] | null
          needs_help_now: string[] | null
          next_steps: Json | null
          one_sentence: string | null
          opening_answer: string | null
          opening_question: string | null
          prompt_id: string | null
          prompt_response: string | null
          reflection: string | null
          reflection_text: string | null
          session_summary_include: boolean
          sleep_quality_int: number | null
          stress_int: number | null
          time_band: string | null
          title: string | null
          trigger_tags: string[] | null
          trigger_text: string | null
          user_id: string
          voice_used: boolean | null
          wellbeing_inputs: Json | null
          wellbeing_score: number | null
        }
        ComputedFields: never
        Insert: {
          additional_notes?: Json | null
          audio_path?: string | null
          audio_transcript?: string | null
          body_location?: string[] | null
          body_zones?: string[] | null
          carrying_tag?: string | null
          carrying_tag_source?: string | null
          created_at?: string | null
          dimensions_version?: number
          energy_level_int?: number | null
          entry_type?: string
          feeling_tags?: string[] | null
          free_text?: string | null
          helped_response?: string | null
          id?: string
          is_demo?: boolean
          is_shared_with_therapist?: boolean
          keep_audio_forever?: boolean
          migration_batch?: string | null
          mode?: string
          moment_type?: string | null
          mood_int?: number | null
          mood_word_custom?: string | null
          mood_words?: string[] | null
          needs_help_now?: string[] | null
          next_steps?: Json | null
          one_sentence?: string | null
          opening_answer?: string | null
          opening_question?: string | null
          prompt_id?: string | null
          prompt_response?: string | null
          reflection?: string | null
          reflection_text?: string | null
          session_summary_include?: boolean
          sleep_quality_int?: number | null
          stress_int?: number | null
          time_band?: string | null
          title?: string | null
          trigger_tags?: string[] | null
          trigger_text?: string | null
          user_id: string
          voice_used?: boolean | null
          wellbeing_inputs?: Json | null
          wellbeing_score?: never
        }
        Update: {
          additional_notes?: Json | null
          audio_path?: string | null
          audio_transcript?: string | null
          body_location?: string[] | null
          body_zones?: string[] | null
          carrying_tag?: string | null
          carrying_tag_source?: string | null
          created_at?: string | null
          dimensions_version?: number
          energy_level_int?: number | null
          entry_type?: string
          feeling_tags?: string[] | null
          free_text?: string | null
          helped_response?: string | null
          id?: string
          is_demo?: boolean
          is_shared_with_therapist?: boolean
          keep_audio_forever?: boolean
          migration_batch?: string | null
          mode?: string
          moment_type?: string | null
          mood_int?: number | null
          mood_word_custom?: string | null
          mood_words?: string[] | null
          needs_help_now?: string[] | null
          next_steps?: Json | null
          one_sentence?: string | null
          opening_answer?: string | null
          opening_question?: string | null
          prompt_id?: string | null
          prompt_response?: string | null
          reflection?: string | null
          reflection_text?: string | null
          session_summary_include?: boolean
          sleep_quality_int?: number | null
          stress_int?: number | null
          time_band?: string | null
          title?: string | null
          trigger_tags?: string[] | null
          trigger_text?: string | null
          user_id?: string
          voice_used?: boolean | null
          wellbeing_inputs?: Json | null
          wellbeing_score?: never
        }
        Relationships: []
      }
      circle_members: {
        Row: {
          circle_id: string
          id: string
          joined_at: string | null
          last_prestart_reminder: string | null
          last_session_reminder: string | null
          status: Database["public"]["Enums"]["circle_member_status"] | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          circle_id: string
          id?: string
          joined_at?: string | null
          last_prestart_reminder?: string | null
          last_session_reminder?: string | null
          status?: Database["public"]["Enums"]["circle_member_status"] | null
          user_id: string
        }
        Update: {
          circle_id?: string
          id?: string
          joined_at?: string | null
          last_prestart_reminder?: string | null
          last_session_reminder?: string | null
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
          {
            foreignKeyName: "circle_members_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      circle_moderator_assignments: {
        Row: {
          assigned_at: string | null
          circle_id: string
          created_at: string | null
          currency: string
          id: string
          notes: string | null
          rate_per_session: number
          status: string
          therapist_user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string | null
          circle_id: string
          created_at?: string | null
          currency?: string
          id?: string
          notes?: string | null
          rate_per_session?: number
          status?: string
          therapist_user_id: string
        }
        Update: {
          assigned_at?: string | null
          circle_id?: string
          created_at?: string | null
          currency?: string
          id?: string
          notes?: string | null
          rate_per_session?: number
          status?: string
          therapist_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "circle_moderator_assignments_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "circle_moderator_assignments_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "circle_moderator_assignments_therapist_user_id_fkey"
            columns: ["therapist_user_id"]
            isOneToOne: false
            referencedRelation: "client_profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "circle_moderator_assignments_therapist_user_id_fkey"
            columns: ["therapist_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "circle_moderator_assignments_therapist_user_id_fkey"
            columns: ["therapist_user_id"]
            isOneToOne: false
            referencedRelation: "therapist_profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      circle_session_notes: {
        Row: {
          action_items: string | null
          circle_id: string
          created_at: string | null
          id: string
          key_takeaways: string | null
          notes: string | null
          session_date: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_items?: string | null
          circle_id: string
          created_at?: string | null
          id?: string
          key_takeaways?: string | null
          notes?: string | null
          session_date?: string
          user_id: string
        }
        Update: {
          action_items?: string | null
          circle_id?: string
          created_at?: string | null
          id?: string
          key_takeaways?: string | null
          notes?: string | null
          session_date?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "circle_session_notes_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "circle_session_notes_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles_public"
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
        ComputedFields: never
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
          experience_key: string | null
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
        ComputedFields: never
        Insert: {
          agenda_template_id?: string | null
          circle_label?: string | null
          created_at?: string | null
          day_of_week?: number | null
          description?: string | null
          experience_key?: string | null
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
          experience_key?: string | null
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
      client_errors: {
        Row: {
          boundary: string
          created_at: string
          id: string
          message: string | null
          pathname: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          boundary: string
          created_at?: string
          id?: string
          message?: string | null
          pathname?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          boundary?: string
          created_at?: string
          id?: string
          message?: string | null
          pathname?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      client_intake_forms: {
        Row: {
          client_age: number | null
          client_request_id: string | null
          client_user_id: string
          consent_to_treat: boolean
          current_medications: string | null
          goals_for_therapy: string | null
          id: string
          presenting_concerns: string | null
          relevant_history: string | null
          safety_considerations: string | null
          submitted_at: string
          therapist_client_id: string | null
          therapist_user_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_age?: number | null
          client_request_id?: string | null
          client_user_id: string
          consent_to_treat?: boolean
          current_medications?: string | null
          goals_for_therapy?: string | null
          id?: string
          presenting_concerns?: string | null
          relevant_history?: string | null
          safety_considerations?: string | null
          submitted_at?: string
          therapist_client_id?: string | null
          therapist_user_id: string
          updated_at?: string
        }
        Update: {
          client_age?: number | null
          client_request_id?: string | null
          client_user_id?: string
          consent_to_treat?: boolean
          current_medications?: string | null
          goals_for_therapy?: string | null
          id?: string
          presenting_concerns?: string | null
          relevant_history?: string | null
          safety_considerations?: string | null
          submitted_at?: string
          therapist_client_id?: string | null
          therapist_user_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_intake_forms_client_request_id_fkey"
            columns: ["client_request_id"]
            isOneToOne: false
            referencedRelation: "client_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_intake_forms_therapist_client_id_fkey"
            columns: ["therapist_client_id"]
            isOneToOne: false
            referencedRelation: "therapist_clients"
            referencedColumns: ["id"]
          },
        ]
      }
      client_invitations: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          invited_email: string
          invited_user_id: string | null
          message: string | null
          responded_at: string | null
          status: string
          therapist_user_id: string
          token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string
          id?: string
          invited_email: string
          invited_user_id?: string | null
          message?: string | null
          responded_at?: string | null
          status?: string
          therapist_user_id: string
          token: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          invited_email?: string
          invited_user_id?: string | null
          message?: string | null
          responded_at?: string | null
          status?: string
          therapist_user_id?: string
          token?: string
        }
        Relationships: []
      }
      client_milestones: {
        Row: {
          client_id: string
          created_at: string
          id: string
          kind: string
          surfaced_in_digest_at: string | null
          viewed_by_therapist_at: string | null
        }
        ComputedFields: never
        Insert: {
          client_id: string
          created_at?: string
          id?: string
          kind: string
          surfaced_in_digest_at?: string | null
          viewed_by_therapist_at?: string | null
        }
        Update: {
          client_id?: string
          created_at?: string
          id?: string
          kind?: string
          surfaced_in_digest_at?: string | null
          viewed_by_therapist_at?: string | null
        }
        Relationships: []
      }
      client_privacy_settings: {
        Row: {
          share_check_ins: boolean
          share_moments: boolean
          share_practices: boolean
          sharing_decided_at: string | null
          sharing_from: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          share_check_ins?: boolean
          share_moments?: boolean
          share_practices?: boolean
          sharing_decided_at?: string | null
          sharing_from?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          share_check_ins?: boolean
          share_moments?: boolean
          share_practices?: boolean
          sharing_decided_at?: string | null
          sharing_from?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      client_requests: {
        Row: {
          client_user_id: string
          created_at: string
          expires_at: string
          id: string
          message: string | null
          responded_at: string | null
          status: string
          therapist_user_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_user_id: string
          created_at?: string
          expires_at?: string
          id?: string
          message?: string | null
          responded_at?: string | null
          status?: string
          therapist_user_id: string
          updated_at?: string
        }
        Update: {
          client_user_id?: string
          created_at?: string
          expires_at?: string
          id?: string
          message?: string | null
          responded_at?: string | null
          status?: string
          therapist_user_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      client_sharing_agreements: {
        Row: {
          agreement_version: string
          client_user_id: string
          id: string
          revoked_at: string | null
          scope: NonNullable<Json>
          signed_at: string
          signed_name: string
          therapist_email: string
        }
        ComputedFields: never
        Insert: {
          agreement_version: string
          client_user_id: string
          id?: string
          revoked_at?: string | null
          scope?: NonNullable<Json>
          signed_at?: string
          signed_name: string
          therapist_email: string
        }
        Update: {
          agreement_version?: string
          client_user_id?: string
          id?: string
          revoked_at?: string | null
          scope?: NonNullable<Json>
          signed_at?: string
          signed_name?: string
          therapist_email?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_sharing_agreements_client_user_id_fkey"
            columns: ["client_user_id"]
            isOneToOne: false
            referencedRelation: "client_profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_sharing_agreements_client_user_id_fkey"
            columns: ["client_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_sharing_agreements_client_user_id_fkey"
            columns: ["client_user_id"]
            isOneToOne: false
            referencedRelation: "therapist_profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      client_therapist_invites: {
        Row: {
          accepted_at: string | null
          accepted_by_user_id: string | null
          client_user_id: string
          created_at: string
          id: string
          note: string | null
          sharing_agreement_id: string | null
          status: string
          therapist_email: string
          therapist_name: string | null
          token: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          accepted_by_user_id?: string | null
          client_user_id: string
          created_at?: string
          id?: string
          note?: string | null
          sharing_agreement_id?: string | null
          status?: string
          therapist_email: string
          therapist_name?: string | null
          token?: string
        }
        Update: {
          accepted_at?: string | null
          accepted_by_user_id?: string | null
          client_user_id?: string
          created_at?: string
          id?: string
          note?: string | null
          sharing_agreement_id?: string | null
          status?: string
          therapist_email?: string
          therapist_name?: string | null
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_therapist_invites_sharing_agreement_id_fkey"
            columns: ["sharing_agreement_id"]
            isOneToOne: false
            referencedRelation: "client_sharing_agreements"
            referencedColumns: ["id"]
          },
        ]
      }
      clinical_assessments: {
        Row: {
          assessment_type: string
          created_at: string
          id: string
          responses: NonNullable<Json>
          severity: string
          total_score: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assessment_type: string
          created_at?: string
          id?: string
          responses?: NonNullable<Json>
          severity: string
          total_score: number
          user_id: string
        }
        Update: {
          assessment_type?: string
          created_at?: string
          id?: string
          responses?: NonNullable<Json>
          severity?: string
          total_score?: number
          user_id?: string
        }
        Relationships: []
      }
      connection_history: {
        Row: {
          client_user_id: string
          created_at: string
          event: string
          id: string
          initiator_role: string
          source_id: string | null
          source_table: string | null
          therapist_user_id: string
        }
        ComputedFields: never
        Insert: {
          client_user_id: string
          created_at?: string
          event: string
          id?: string
          initiator_role: string
          source_id?: string | null
          source_table?: string | null
          therapist_user_id: string
        }
        Update: {
          client_user_id?: string
          created_at?: string
          event?: string
          id?: string
          initiator_role?: string
          source_id?: string | null
          source_table?: string | null
          therapist_user_id?: string
        }
        Relationships: []
      }
      daily_feature_usage: {
        Row: {
          created_at: string | null
          date: string | null
          feature: string
          id: string
          updated_at: string | null
          usage_count: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          date?: string | null
          feature: string
          id?: string
          updated_at?: string | null
          usage_count?: number | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          date?: string | null
          feature?: string
          id?: string
          updated_at?: string | null
          usage_count?: number | null
          user_id?: string
        }
        Relationships: []
      }
      daily_focus: {
        Row: {
          anchor: string | null
          carry_context: NonNullable<Json>
          category: string
          completions: NonNullable<Json>
          created_at: string
          cta_label: string
          cta_route: string
          extension: string | null
          focus_date: string
          id: string
          opening_line: string | null
          pattern_line: string | null
          prompt: string
          source: string
          steps: Json | null
          theme: string | null
          time_band: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          anchor?: string | null
          carry_context?: NonNullable<Json>
          category: string
          completions?: NonNullable<Json>
          created_at?: string
          cta_label: string
          cta_route: string
          extension?: string | null
          focus_date: string
          id?: string
          opening_line?: string | null
          pattern_line?: string | null
          prompt: string
          source?: string
          steps?: Json | null
          theme?: string | null
          time_band?: string | null
          title: string
          user_id: string
        }
        Update: {
          anchor?: string | null
          carry_context?: NonNullable<Json>
          category?: string
          completions?: NonNullable<Json>
          created_at?: string
          cta_label?: string
          cta_route?: string
          extension?: string | null
          focus_date?: string
          id?: string
          opening_line?: string | null
          pattern_line?: string | null
          prompt?: string
          source?: string
          steps?: Json | null
          theme?: string | null
          time_band?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      daily_plans: {
        Row: {
          created_at: string
          generated_at: string
          id: string
          journey_key: string | null
          plan_date: string
          reflection_at: string | null
          reflection_text: string | null
          refresh_count: number
          steps: NonNullable<Json>
          theme_line: string
          updated_at: string
          user_id: string
          variant_history: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          generated_at?: string
          id?: string
          journey_key?: string | null
          plan_date: string
          reflection_at?: string | null
          reflection_text?: string | null
          refresh_count?: number
          steps?: NonNullable<Json>
          theme_line: string
          updated_at?: string
          user_id: string
          variant_history?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          generated_at?: string
          id?: string
          journey_key?: string | null
          plan_date?: string
          reflection_at?: string | null
          reflection_text?: string | null
          refresh_count?: number
          steps?: NonNullable<Json>
          theme_line?: string
          updated_at?: string
          user_id?: string
          variant_history?: NonNullable<Json>
        }
        Relationships: []
      }
      dismissals: {
        Row: {
          created_at: string
          id: string
          item_key: string
          resolution: string
          surface: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_key: string
          resolution?: string
          surface: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          item_key?: string
          resolution?: string
          surface?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      early_access_signups: {
        Row: {
          created_at: string
          email: string
          id: string
          locale: string | null
          notified: boolean
          role: string | null
          source: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          locale?: string | null
          notified?: boolean
          role?: string | null
          source?: string | null
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          locale?: string | null
          notified?: boolean
          role?: string | null
          source?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      encouragement_messages: {
        Row: {
          created_at: string | null
          from_user: string
          id: string
          message: string
          message_type: string
          partnership_id: string | null
          read_at: string | null
          to_user: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          from_user: string
          id?: string
          message: string
          message_type?: string
          partnership_id?: string | null
          read_at?: string | null
          to_user: string
        }
        Update: {
          created_at?: string | null
          from_user?: string
          id?: string
          message?: string
          message_type?: string
          partnership_id?: string | null
          read_at?: string | null
          to_user?: string
        }
        Relationships: [
          {
            foreignKeyName: "encouragement_messages_from_user_fkey"
            columns: ["from_user"]
            isOneToOne: false
            referencedRelation: "client_profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "encouragement_messages_from_user_fkey"
            columns: ["from_user"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "encouragement_messages_from_user_fkey"
            columns: ["from_user"]
            isOneToOne: false
            referencedRelation: "therapist_profiles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "encouragement_messages_partnership_id_fkey"
            columns: ["partnership_id"]
            isOneToOne: false
            referencedRelation: "accountability_partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "encouragement_messages_to_user_fkey"
            columns: ["to_user"]
            isOneToOne: false
            referencedRelation: "client_profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "encouragement_messages_to_user_fkey"
            columns: ["to_user"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "encouragement_messages_to_user_fkey"
            columns: ["to_user"]
            isOneToOne: false
            referencedRelation: "therapist_profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      energy_audit_entries: {
        Row: {
          cognitive_load: number | null
          created_at: string | null
          decision_count: number | null
          energy_drains: Json | null
          energy_gains: Json | null
          entry_date: string
          id: string
          notes: string | null
          recovery_activities: Json | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cognitive_load?: number | null
          created_at?: string | null
          decision_count?: number | null
          energy_drains?: Json | null
          energy_gains?: Json | null
          entry_date?: string
          id?: string
          notes?: string | null
          recovery_activities?: Json | null
          user_id: string
        }
        Update: {
          cognitive_load?: number | null
          created_at?: string | null
          decision_count?: number | null
          energy_drains?: Json | null
          energy_gains?: Json | null
          entry_date?: string
          id?: string
          notes?: string | null
          recovery_activities?: Json | null
          user_id?: string
        }
        Relationships: []
      }
      exposure_ladder_items: {
        Row: {
          attempts: number
          created_at: string | null
          fear_description: string
          id: string
          intensity_level: number
          last_attempt_at: string | null
          notes: string | null
          order_index: number
          successful_attempts: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string | null
          fear_description: string
          id?: string
          intensity_level: number
          last_attempt_at?: string | null
          notes?: string | null
          order_index?: number
          successful_attempts?: number
          user_id: string
        }
        Update: {
          attempts?: number
          created_at?: string | null
          fear_description?: string
          id?: string
          intensity_level?: number
          last_attempt_at?: string | null
          notes?: string | null
          order_index?: number
          successful_attempts?: number
          user_id?: string
        }
        Relationships: []
      }
      external_clients: {
        Row: {
          created_at: string
          display_name: string
          email: string | null
          id: string
          invite_sent_at: string | null
          is_demo: boolean
          notes: string | null
          phone: string | null
          therapist_user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name: string
          email?: string | null
          id?: string
          invite_sent_at?: string | null
          is_demo?: boolean
          notes?: string | null
          phone?: string | null
          therapist_user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string
          email?: string | null
          id?: string
          invite_sent_at?: string | null
          is_demo?: boolean
          notes?: string | null
          phone?: string | null
          therapist_user_id?: string
        }
        Relationships: []
      }
      feature_flags: {
        Row: {
          created_at: string
          description: string | null
          enabled: boolean
          id: string
          key: string
          name: string
          rollout_percentage: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          enabled?: boolean
          id?: string
          key: string
          name: string
          rollout_percentage?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          enabled?: boolean
          id?: string
          key?: string
          name?: string
          rollout_percentage?: number
          updated_at?: string
        }
        Relationships: []
      }
      focus_action_library: {
        Row: {
          body: string
          category: string
          created_at: string
          duration_min: number | null
          evidence_tag: string | null
          id: string
          intensity: number
          is_active: boolean
          route: string | null
          time_bands: string[]
          title: string
          triggers: string[]
          updated_at: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          body: string
          category: string
          created_at?: string
          duration_min?: number | null
          evidence_tag?: string | null
          id?: string
          intensity?: number
          is_active?: boolean
          route?: string | null
          time_bands?: string[]
          title: string
          triggers?: string[]
          updated_at?: string
          weight?: number
        }
        Update: {
          body?: string
          category?: string
          created_at?: string
          duration_min?: number | null
          evidence_tag?: string | null
          id?: string
          intensity?: number
          is_active?: boolean
          route?: string | null
          time_bands?: string[]
          title?: string
          triggers?: string[]
          updated_at?: string
          weight?: number
        }
        Relationships: []
      }
      focus_recommendations: {
        Row: {
          action_id: string | null
          body: string
          category: string | null
          completed_at: string | null
          concern: string | null
          created_at: string
          duration_min: number | null
          focus_date: string
          id: string
          is_goal: boolean
          language: string
          note: string | null
          plan_summary: string | null
          plan_title: string | null
          rating: number | null
          reason: string | null
          route: string | null
          severity: number
          slot: string
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_id?: string | null
          body: string
          category?: string | null
          completed_at?: string | null
          concern?: string | null
          created_at?: string
          duration_min?: number | null
          focus_date?: string
          id?: string
          is_goal?: boolean
          language?: string
          note?: string | null
          plan_summary?: string | null
          plan_title?: string | null
          rating?: number | null
          reason?: string | null
          route?: string | null
          severity?: number
          slot: string
          status?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          action_id?: string | null
          body?: string
          category?: string | null
          completed_at?: string | null
          concern?: string | null
          created_at?: string
          duration_min?: number | null
          focus_date?: string
          id?: string
          is_goal?: boolean
          language?: string
          note?: string | null
          plan_summary?: string | null
          plan_title?: string | null
          rating?: number | null
          reason?: string | null
          route?: string | null
          severity?: number
          slot?: string
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "focus_recommendations_action_id_fkey"
            columns: ["action_id"]
            isOneToOne: false
            referencedRelation: "focus_action_library"
            referencedColumns: ["id"]
          },
        ]
      }
      insight_actions: {
        Row: {
          action_key: string
          active: boolean
          created_at: string
          cta_href: string | null
          cta_kind: string
          dimension: Database["public"]["Enums"]["wellbeing_dimension"]
          direction: Database["public"]["Enums"]["wellbeing_direction"] | null
          id: string
          label: string
          priority: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action_key: string
          active?: boolean
          created_at?: string
          cta_href?: string | null
          cta_kind: string
          dimension: Database["public"]["Enums"]["wellbeing_dimension"]
          direction?: Database["public"]["Enums"]["wellbeing_direction"] | null
          id?: string
          label: string
          priority?: number
          updated_at?: string
        }
        Update: {
          action_key?: string
          active?: boolean
          created_at?: string
          cta_href?: string | null
          cta_kind?: string
          dimension?: Database["public"]["Enums"]["wellbeing_dimension"]
          direction?: Database["public"]["Enums"]["wellbeing_direction"] | null
          id?: string
          label?: string
          priority?: number
          updated_at?: string
        }
        Relationships: []
      }
      intervention_outcomes: {
        Row: {
          after_score: number | null
          at: string
          before_score: number | null
          created_at: string
          delta: number | null
          id: string
          intervention_key: string
          source_notice_key: string | null
          target_dimension:
            | Database["public"]["Enums"]["wellbeing_dimension"]
            | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          after_score?: number | null
          at?: string
          before_score?: number | null
          created_at?: string
          delta?: number | null
          id?: string
          intervention_key: string
          source_notice_key?: string | null
          target_dimension?:
            | Database["public"]["Enums"]["wellbeing_dimension"]
            | null
          user_id: string
        }
        Update: {
          after_score?: number | null
          at?: string
          before_score?: number | null
          created_at?: string
          delta?: number | null
          id?: string
          intervention_key?: string
          source_notice_key?: string | null
          target_dimension?:
            | Database["public"]["Enums"]["wellbeing_dimension"]
            | null
          user_id?: string
        }
        Relationships: []
      }
      known_devices: {
        Row: {
          device_hash: string
          first_seen_at: string
          id: string
          ip_prefix: string | null
          last_seen_at: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          device_hash: string
          first_seen_at?: string
          id?: string
          ip_prefix?: string | null
          last_seen_at?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          device_hash?: string
          first_seen_at?: string
          id?: string
          ip_prefix?: string | null
          last_seen_at?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      legal_acceptances: {
        Row: {
          accepted_at: string
          id: string
          kind: string
          user_id: string
          version: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          id?: string
          kind: string
          user_id: string
          version: string
        }
        Update: {
          accepted_at?: string
          id?: string
          kind?: string
          user_id?: string
          version?: string
        }
        Relationships: []
      }
      life_experience_categories: {
        Row: {
          created_at: string
          description: string | null
          experience_key: string
          experience_label: string
          group_key: string
          group_label: string
          id: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          experience_key: string
          experience_label: string
          group_key: string
          group_label: string
          id?: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          experience_key?: string
          experience_label?: string
          group_key?: string
          group_label?: string
          id?: string
          sort_order?: number
        }
        Relationships: []
      }
      message_notifications: {
        Row: {
          created_at: string | null
          id: string
          message_type: string
          read_at: string | null
          reference_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          message_type: string
          read_at?: string | null
          reference_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          message_type?: string
          read_at?: string | null
          reference_id?: string | null
          user_id?: string
        }
        Relationships: []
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
        ComputedFields: never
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
          {
            foreignKeyName: "moderation_logs_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      moderator_payouts: {
        Row: {
          created_at: string | null
          currency: string
          id: string
          notes: string | null
          period_end: string
          period_start: string
          processed_at: string | null
          status: string
          stripe_transfer_id: string | null
          therapist_user_id: string
          total_amount: number
          total_sessions: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          currency?: string
          id?: string
          notes?: string | null
          period_end: string
          period_start: string
          processed_at?: string | null
          status?: string
          stripe_transfer_id?: string | null
          therapist_user_id: string
          total_amount: number
          total_sessions: number
        }
        Update: {
          created_at?: string | null
          currency?: string
          id?: string
          notes?: string | null
          period_end?: string
          period_start?: string
          processed_at?: string | null
          status?: string
          stripe_transfer_id?: string | null
          therapist_user_id?: string
          total_amount?: number
          total_sessions?: number
        }
        Relationships: [
          {
            foreignKeyName: "moderator_payouts_therapist_user_id_fkey"
            columns: ["therapist_user_id"]
            isOneToOne: false
            referencedRelation: "client_profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moderator_payouts_therapist_user_id_fkey"
            columns: ["therapist_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moderator_payouts_therapist_user_id_fkey"
            columns: ["therapist_user_id"]
            isOneToOne: false
            referencedRelation: "therapist_profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      moderator_sessions: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          assignment_id: string
          attendee_count: number | null
          circle_id: string
          created_at: string | null
          duration_minutes: number | null
          id: string
          notes: string | null
          rate_applied: number
          session_date: string
          status: string
          therapist_user_id: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          assignment_id: string
          attendee_count?: number | null
          circle_id: string
          created_at?: string | null
          duration_minutes?: number | null
          id?: string
          notes?: string | null
          rate_applied: number
          session_date: string
          status?: string
          therapist_user_id: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          assignment_id?: string
          attendee_count?: number | null
          circle_id?: string
          created_at?: string | null
          duration_minutes?: number | null
          id?: string
          notes?: string | null
          rate_applied?: number
          session_date?: string
          status?: string
          therapist_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "moderator_sessions_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "client_profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moderator_sessions_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moderator_sessions_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "therapist_profiles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moderator_sessions_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "circle_moderator_assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moderator_sessions_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moderator_sessions_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moderator_sessions_therapist_user_id_fkey"
            columns: ["therapist_user_id"]
            isOneToOne: false
            referencedRelation: "client_profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moderator_sessions_therapist_user_id_fkey"
            columns: ["therapist_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moderator_sessions_therapist_user_id_fkey"
            columns: ["therapist_user_id"]
            isOneToOne: false
            referencedRelation: "therapist_profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      moderator_track_assignments: {
        Row: {
          assigned_at: string | null
          id: string
          moderator_user_id: string
          track_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string | null
          id?: string
          moderator_user_id: string
          track_id: string
        }
        Update: {
          assigned_at?: string | null
          id?: string
          moderator_user_id?: string
          track_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "moderator_track_assignments_track_id_fkey"
            columns: ["track_id"]
            isOneToOne: false
            referencedRelation: "tracks"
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
        ComputedFields: never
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
          module_id: string | null
          response: string
          tool_type: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          capacity_level?: string | null
          created_at?: string | null
          id?: string
          module_id?: string | null
          response: string
          tool_type?: string | null
          user_id: string
        }
        Update: {
          capacity_level?: string | null
          created_at?: string | null
          id?: string
          module_id?: string | null
          response?: string
          tool_type?: string | null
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
        ComputedFields: never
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
      notification_preferences: {
        Row: {
          created_at: string
          email_all_notifications: boolean
          email_client_messages: boolean
          email_client_requests: boolean
          push_messages: boolean
          push_new_connection: boolean
          push_pre_session_digest: boolean
          push_self_reminders: boolean
          push_session_request: boolean
          push_system_updates: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email_all_notifications?: boolean
          email_client_messages?: boolean
          email_client_requests?: boolean
          push_messages?: boolean
          push_new_connection?: boolean
          push_pre_session_digest?: boolean
          push_self_reminders?: boolean
          push_session_request?: boolean
          push_system_updates?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email_all_notifications?: boolean
          email_client_messages?: boolean
          email_client_requests?: boolean
          push_messages?: boolean
          push_new_connection?: boolean
          push_pre_session_digest?: boolean
          push_self_reminders?: boolean
          push_session_request?: boolean
          push_system_updates?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          data: Json | null
          dismissed_at: string | null
          emailed_at: string | null
          id: string
          kind: string
          pushed_at: string | null
          read_at: string | null
          route: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          data?: Json | null
          dismissed_at?: string | null
          emailed_at?: string | null
          id?: string
          kind: string
          pushed_at?: string | null
          read_at?: string | null
          route?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          data?: Json | null
          dismissed_at?: string | null
          emailed_at?: string | null
          id?: string
          kind?: string
          pushed_at?: string | null
          read_at?: string | null
          route?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      org_insights_opt_outs: {
        Row: {
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "org_insights_opt_outs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "client_profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "org_insights_opt_outs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "org_insights_opt_outs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "therapist_profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      org_invite_codes: {
        Row: {
          code: string
          created_at: string | null
          expires_at: string | null
          id: string
          organization_id: string
          uses_remaining: number | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string | null
          expires_at?: string | null
          id?: string
          organization_id: string
          uses_remaining?: number | null
        }
        Update: {
          code?: string
          created_at?: string | null
          expires_at?: string | null
          id?: string
          organization_id?: string
          uses_remaining?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "org_invite_codes_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_departments: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          name: string
          organization_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          name: string
          organization_id: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          name?: string
          organization_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_departments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_licenses: {
        Row: {
          billing_period: string
          expires_at: string | null
          id: string
          license_type: string
          organization_id: string
          seat_count: number
          started_at: string | null
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          used_seats: number
        }
        ComputedFields: never
        Insert: {
          billing_period?: string
          expires_at?: string | null
          id?: string
          license_type?: string
          organization_id: string
          seat_count?: number
          started_at?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          used_seats?: number
        }
        Update: {
          billing_period?: string
          expires_at?: string | null
          id?: string
          license_type?: string
          organization_id?: string
          seat_count?: number
          started_at?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          used_seats?: number
        }
        Relationships: [
          {
            foreignKeyName: "organization_licenses_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_members: {
        Row: {
          department_id: string | null
          id: string
          joined_at: string | null
          organization_id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          department_id?: string | null
          id?: string
          joined_at?: string | null
          organization_id: string
          role?: string
          user_id: string
        }
        Update: {
          department_id?: string | null
          id?: string
          joined_at?: string | null
          organization_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_members_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "organization_departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organization_members_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organization_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "client_profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organization_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organization_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "therapist_profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          created_at: string | null
          id: string
          logo_url: string | null
          name: string
          settings: Json | null
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          logo_url?: string | null
          name: string
          settings?: Json | null
          type?: string
        }
        Update: {
          created_at?: string | null
          id?: string
          logo_url?: string | null
          name?: string
          settings?: Json | null
          type?: string
        }
        Relationships: []
      }
      outcome_metrics: {
        Row: {
          checkin_id: string
          created_at: string
          id: string
          metric_type: string
          metric_value: number
          notes: string | null
        }
        ComputedFields: never
        Insert: {
          checkin_id: string
          created_at?: string
          id?: string
          metric_type: string
          metric_value: number
          notes?: string | null
        }
        Update: {
          checkin_id?: string
          created_at?: string
          id?: string
          metric_type?: string
          metric_value?: number
          notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "outcome_metrics_checkin_id_fkey"
            columns: ["checkin_id"]
            isOneToOne: false
            referencedRelation: "weekly_outcome_checkins"
            referencedColumns: ["id"]
          },
        ]
      }
      pattern_reflections: {
        Row: {
          body: string
          created_at: string
          dismissed_at: string | null
          id: string
          kind: string
          source_window_end: string | null
          source_window_start: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          dismissed_at?: string | null
          id?: string
          kind: string
          source_window_end?: string | null
          source_window_start?: string | null
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          dismissed_at?: string | null
          id?: string
          kind?: string
          source_window_end?: string | null
          source_window_start?: string | null
          user_id?: string
        }
        Relationships: []
      }
      pending_signups: {
        Row: {
          created_at: string
          email: string
          first_entered_at: string
          id: string
          last_entered_at: string
          reminder_sent_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          first_entered_at?: string
          id?: string
          last_entered_at?: string
          reminder_sent_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          first_entered_at?: string
          id?: string
          last_entered_at?: string
          reminder_sent_at?: string | null
        }
        Relationships: []
      }
      pre_session_digests: {
        Row: {
          client_user_id: string
          generated_at: string
          id: string
          narrative: string
          risk_summary: string | null
          session_booking_id: string
          themes: string[]
          therapist_user_id: string
        }
        ComputedFields: never
        Insert: {
          client_user_id: string
          generated_at?: string
          id?: string
          narrative: string
          risk_summary?: string | null
          session_booking_id: string
          themes?: string[]
          therapist_user_id: string
        }
        Update: {
          client_user_id?: string
          generated_at?: string
          id?: string
          narrative?: string
          risk_summary?: string | null
          session_booking_id?: string
          themes?: string[]
          therapist_user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          accepted_client_countries: string[]
          accepting_new_clients: boolean | null
          accessibility_info: string | null
          accessibility_notes: string | null
          accreditation_body: string | null
          accreditation_number: string | null
          additional_certifications: string | null
          additional_context: string | null
          age_range: string | null
          allow_client_messaging: boolean
          assessment_reminder_enabled: boolean | null
          availability_summary: string | null
          availability_windows: Json | null
          avg_response_time: string | null
          awards: string | null
          banner_url: string | null
          baseline_assessment_completed: boolean | null
          between_session_challenges: string[] | null
          between_session_model:
            | Database["public"]["Enums"]["therapist_between_session_model"]
            | null
          boundaries_configured_at: string | null
          boundaries_public_note: string | null
          calendar_preferences: string | null
          cancellation_policy: string | null
          client_location_note: string | null
          client_tour_completed: boolean
          coping_patterns: string[] | null
          country: string | null
          created_at: string | null
          cultural_expertise: string[] | null
          cultural_expertise_pending: string[] | null
          current_client_count: number | null
          custom_focus_areas: string[]
          custom_onboarding_goals: string[]
          daily_anchor_ritual: string | null
          daily_quote_enabled: boolean | null
          discoverability_intro_dismissed_at: string | null
          discoverable: boolean
          discoverable_rejection_reason: string | null
          discoverable_show_accreditation: boolean
          discoverable_status: string
          discoverable_submitted_at: string | null
          dismissed_first_client_prompt: boolean
          education: string | null
          education_details: string | null
          eligibility_confirmed: boolean | null
          email: string
          energy_level: string | null
          evening_availability: boolean | null
          evening_ritual_time: string | null
          evening_weekend_availability: boolean | null
          faith_based: boolean | null
          first_session_expectations: string | null
          focus_area_context: NonNullable<Json>
          focus_areas_updated_at: string | null
          focus_recheck_completed_at: string | null
          free_consultation: boolean | null
          government_id_url: string | null
          government_id_url_pending: string | null
          has_demo_client: boolean
          id: string
          insurance_accepted: string[] | null
          intensity_level: string | null
          intent_reasons: string[] | null
          intent_role: string | null
          intro_video_url: string | null
          intro_video_url_pending: string | null
          is_banned: boolean
          languages: string[] | null
          last_active_at: string | null
          last_assessment_reminder: string | null
          last_quote_notification: string | null
          last_reengagement_email: string | null
          last_streak_reminder: string | null
          lgbtq_affirming: boolean | null
          license_number: string | null
          license_number_pending: string | null
          licensing_body: string | null
          licensing_body_pending: string | null
          life_context: string[]
          life_context_custom: string | null
          life_context_updated_at: string | null
          life_experiences: NonNullable<Json>
          life_experiences_prompted_at: string | null
          lifecycle_email_state: NonNullable<Json>
          location: string | null
          max_client_age: number | null
          memberships: string | null
          messaging_quiet_hours: Json | null
          min_client_age: number | null
          moderation_reason: string | null
          moderation_updated_at: string | null
          moderation_updated_by: string | null
          mood_goal_set_at: string | null
          mood_goal_target: number | null
          nickname: string | null
          office_address: string | null
          onboarding_completed: boolean | null
          onboarding_goals: string[] | null
          organization_id: string | null
          practice_modality: string | null
          practice_website: string | null
          preferred_nudge_time: string | null
          professional_memberships: string[] | null
          professional_title: string | null
          professional_title_pending: string | null
          profile_banner_url: string | null
          profile_banner_url_pending: string | null
          profile_changes_rejection_reason: string | null
          profile_changes_reviewed_at: string | null
          profile_completeness: number
          profile_status: string
          pronouns: string | null
          public_accepting_clients: boolean
          public_availability: string[] | null
          public_availability_pending: string[] | null
          public_bio: string | null
          public_bio_pending: string | null
          public_city: string | null
          public_client_types: string[] | null
          public_country: string | null
          public_display_name: string | null
          public_fee_amount: number | null
          public_fee_amount_pending: number | null
          public_fee_currency: string | null
          public_focus_areas: string[]
          public_focus_areas_pending: string[] | null
          public_good_fit_if: string[] | null
          public_languages: string[]
          public_modality: string | null
          public_photo_url: string | null
          public_photo_url_pending: string | null
          public_pronouns: string | null
          public_qualifications: string[] | null
          public_region: string | null
          public_session_format: string
          public_sliding_scale: boolean | null
          public_style_descriptors: string[] | null
          public_what_to_expect: string | null
          public_years_experience: number | null
          publications: string | null
          qualifications: string | null
          reengagement_email_unsubscribed: boolean | null
          referral_code: string | null
          referral_source: string | null
          registration_number_verified_at: string | null
          reminder_time: string | null
          reminder_time_chosen: boolean
          response_time_hours: number | null
          review_cadence:
            | Database["public"]["Enums"]["therapist_review_cadence"]
            | null
          session_fee_max: number | null
          session_fee_min: number | null
          session_format: string | null
          session_formats: string[] | null
          session_length_minutes: number | null
          short_bio: string | null
          show_accreditation_public: boolean | null
          sliding_scale: boolean | null
          sliding_scale_note: string | null
          social_links: Json | null
          soft_deleted_at: string | null
          stability_sprint_completed: boolean | null
          stability_sprint_started_at: string | null
          strikes_count: number | null
          support_goals: string[] | null
          support_preference: string | null
          suspended_until: string | null
          therapist_agreement_accepted_at: string | null
          therapist_available: boolean | null
          therapist_avatar_url: string | null
          therapist_avatar_url_pending: string | null
          therapist_bio: string | null
          therapist_currency: string | null
          therapist_fees_note: string | null
          therapist_fees_note_pending: string | null
          therapist_hourly_rate: number | null
          therapist_how_i_work: string | null
          therapist_how_i_work_pending: string | null
          therapist_languages: string[] | null
          therapist_modalities: string[] | null
          therapist_modalities_pending: string[] | null
          therapist_quiet_mode: NonNullable<Json>
          therapist_specialties: string[] | null
          therapist_tour_completed: boolean
          therapist_verified: boolean | null
          therapist_weekly_review_unsubscribed: boolean
          therapist_welcome_seen_at: string | null
          therapy_types: string[] | null
          timezone: string | null
          tone_preferences: string[]
          treatment_philosophy: string | null
          treatment_philosophy_pending: string | null
          typical_availability: string | null
          verification_status: Json | null
          website_url: string | null
          week4_reflection_answered_at: string | null
          weekend_availability: boolean | null
          welcome_message: string | null
          welcome_message_pending: string | null
          who_i_work_with: string | null
          years_experience: number | null
          years_licensed: number | null
          compute_therapist_profile_completeness: number | null
        }
        ComputedFields: "compute_therapist_profile_completeness"
        Insert: {
          accepted_client_countries?: string[]
          accepting_new_clients?: boolean | null
          accessibility_info?: string | null
          accessibility_notes?: string | null
          accreditation_body?: string | null
          accreditation_number?: string | null
          additional_certifications?: string | null
          additional_context?: string | null
          age_range?: string | null
          allow_client_messaging?: boolean
          assessment_reminder_enabled?: boolean | null
          availability_summary?: string | null
          availability_windows?: Json | null
          avg_response_time?: string | null
          awards?: string | null
          banner_url?: string | null
          baseline_assessment_completed?: boolean | null
          between_session_challenges?: string[] | null
          between_session_model?:
            | Database["public"]["Enums"]["therapist_between_session_model"]
            | null
          boundaries_configured_at?: string | null
          boundaries_public_note?: string | null
          calendar_preferences?: string | null
          cancellation_policy?: string | null
          client_location_note?: string | null
          client_tour_completed?: boolean
          coping_patterns?: string[] | null
          country?: string | null
          created_at?: string | null
          cultural_expertise?: string[] | null
          cultural_expertise_pending?: string[] | null
          current_client_count?: number | null
          custom_focus_areas?: string[]
          custom_onboarding_goals?: string[]
          daily_anchor_ritual?: string | null
          daily_quote_enabled?: boolean | null
          discoverability_intro_dismissed_at?: string | null
          discoverable?: boolean
          discoverable_rejection_reason?: string | null
          discoverable_show_accreditation?: boolean
          discoverable_status?: string
          discoverable_submitted_at?: string | null
          dismissed_first_client_prompt?: boolean
          education?: string | null
          education_details?: string | null
          eligibility_confirmed?: boolean | null
          email: string
          energy_level?: string | null
          evening_availability?: boolean | null
          evening_ritual_time?: string | null
          evening_weekend_availability?: boolean | null
          faith_based?: boolean | null
          first_session_expectations?: string | null
          focus_area_context?: NonNullable<Json>
          focus_areas_updated_at?: string | null
          focus_recheck_completed_at?: string | null
          free_consultation?: boolean | null
          government_id_url?: string | null
          government_id_url_pending?: string | null
          has_demo_client?: boolean
          id: string
          insurance_accepted?: string[] | null
          intensity_level?: string | null
          intent_reasons?: string[] | null
          intent_role?: string | null
          intro_video_url?: string | null
          intro_video_url_pending?: string | null
          is_banned?: boolean
          languages?: string[] | null
          last_active_at?: string | null
          last_assessment_reminder?: string | null
          last_quote_notification?: string | null
          last_reengagement_email?: string | null
          last_streak_reminder?: string | null
          lgbtq_affirming?: boolean | null
          license_number?: string | null
          license_number_pending?: string | null
          licensing_body?: string | null
          licensing_body_pending?: string | null
          life_context?: string[]
          life_context_custom?: string | null
          life_context_updated_at?: string | null
          life_experiences?: NonNullable<Json>
          life_experiences_prompted_at?: string | null
          lifecycle_email_state?: NonNullable<Json>
          location?: string | null
          max_client_age?: number | null
          memberships?: string | null
          messaging_quiet_hours?: Json | null
          min_client_age?: number | null
          moderation_reason?: string | null
          moderation_updated_at?: string | null
          moderation_updated_by?: string | null
          mood_goal_set_at?: string | null
          mood_goal_target?: number | null
          nickname?: string | null
          office_address?: string | null
          onboarding_completed?: boolean | null
          onboarding_goals?: string[] | null
          organization_id?: string | null
          practice_modality?: string | null
          practice_website?: string | null
          preferred_nudge_time?: string | null
          professional_memberships?: string[] | null
          professional_title?: string | null
          professional_title_pending?: string | null
          profile_banner_url?: string | null
          profile_banner_url_pending?: string | null
          profile_changes_rejection_reason?: string | null
          profile_changes_reviewed_at?: string | null
          profile_completeness?: number
          profile_status?: string
          pronouns?: string | null
          public_accepting_clients?: boolean
          public_availability?: string[] | null
          public_availability_pending?: string[] | null
          public_bio?: string | null
          public_bio_pending?: string | null
          public_city?: string | null
          public_client_types?: string[] | null
          public_country?: string | null
          public_display_name?: string | null
          public_fee_amount?: number | null
          public_fee_amount_pending?: number | null
          public_fee_currency?: string | null
          public_focus_areas?: string[]
          public_focus_areas_pending?: string[] | null
          public_good_fit_if?: string[] | null
          public_languages?: string[]
          public_modality?: string | null
          public_photo_url?: string | null
          public_photo_url_pending?: string | null
          public_pronouns?: string | null
          public_qualifications?: string[] | null
          public_region?: string | null
          public_session_format?: string
          public_sliding_scale?: boolean | null
          public_style_descriptors?: string[] | null
          public_what_to_expect?: string | null
          public_years_experience?: number | null
          publications?: string | null
          qualifications?: string | null
          reengagement_email_unsubscribed?: boolean | null
          referral_code?: string | null
          referral_source?: string | null
          registration_number_verified_at?: string | null
          reminder_time?: string | null
          reminder_time_chosen?: boolean
          response_time_hours?: number | null
          review_cadence?:
            | Database["public"]["Enums"]["therapist_review_cadence"]
            | null
          session_fee_max?: number | null
          session_fee_min?: number | null
          session_format?: string | null
          session_formats?: string[] | null
          session_length_minutes?: number | null
          short_bio?: string | null
          show_accreditation_public?: boolean | null
          sliding_scale?: boolean | null
          sliding_scale_note?: string | null
          social_links?: Json | null
          soft_deleted_at?: string | null
          stability_sprint_completed?: boolean | null
          stability_sprint_started_at?: string | null
          strikes_count?: number | null
          support_goals?: string[] | null
          support_preference?: string | null
          suspended_until?: string | null
          therapist_agreement_accepted_at?: string | null
          therapist_available?: boolean | null
          therapist_avatar_url?: string | null
          therapist_avatar_url_pending?: string | null
          therapist_bio?: string | null
          therapist_currency?: string | null
          therapist_fees_note?: string | null
          therapist_fees_note_pending?: string | null
          therapist_hourly_rate?: number | null
          therapist_how_i_work?: string | null
          therapist_how_i_work_pending?: string | null
          therapist_languages?: string[] | null
          therapist_modalities?: string[] | null
          therapist_modalities_pending?: string[] | null
          therapist_quiet_mode?: NonNullable<Json>
          therapist_specialties?: string[] | null
          therapist_tour_completed?: boolean
          therapist_verified?: boolean | null
          therapist_weekly_review_unsubscribed?: boolean
          therapist_welcome_seen_at?: string | null
          therapy_types?: string[] | null
          timezone?: string | null
          tone_preferences?: string[]
          treatment_philosophy?: string | null
          treatment_philosophy_pending?: string | null
          typical_availability?: string | null
          verification_status?: Json | null
          website_url?: string | null
          week4_reflection_answered_at?: string | null
          weekend_availability?: boolean | null
          welcome_message?: string | null
          welcome_message_pending?: string | null
          who_i_work_with?: string | null
          years_experience?: number | null
          years_licensed?: number | null
        }
        Update: {
          accepted_client_countries?: string[]
          accepting_new_clients?: boolean | null
          accessibility_info?: string | null
          accessibility_notes?: string | null
          accreditation_body?: string | null
          accreditation_number?: string | null
          additional_certifications?: string | null
          additional_context?: string | null
          age_range?: string | null
          allow_client_messaging?: boolean
          assessment_reminder_enabled?: boolean | null
          availability_summary?: string | null
          availability_windows?: Json | null
          avg_response_time?: string | null
          awards?: string | null
          banner_url?: string | null
          baseline_assessment_completed?: boolean | null
          between_session_challenges?: string[] | null
          between_session_model?:
            | Database["public"]["Enums"]["therapist_between_session_model"]
            | null
          boundaries_configured_at?: string | null
          boundaries_public_note?: string | null
          calendar_preferences?: string | null
          cancellation_policy?: string | null
          client_location_note?: string | null
          client_tour_completed?: boolean
          coping_patterns?: string[] | null
          country?: string | null
          created_at?: string | null
          cultural_expertise?: string[] | null
          cultural_expertise_pending?: string[] | null
          current_client_count?: number | null
          custom_focus_areas?: string[]
          custom_onboarding_goals?: string[]
          daily_anchor_ritual?: string | null
          daily_quote_enabled?: boolean | null
          discoverability_intro_dismissed_at?: string | null
          discoverable?: boolean
          discoverable_rejection_reason?: string | null
          discoverable_show_accreditation?: boolean
          discoverable_status?: string
          discoverable_submitted_at?: string | null
          dismissed_first_client_prompt?: boolean
          education?: string | null
          education_details?: string | null
          eligibility_confirmed?: boolean | null
          email?: string
          energy_level?: string | null
          evening_availability?: boolean | null
          evening_ritual_time?: string | null
          evening_weekend_availability?: boolean | null
          faith_based?: boolean | null
          first_session_expectations?: string | null
          focus_area_context?: NonNullable<Json>
          focus_areas_updated_at?: string | null
          focus_recheck_completed_at?: string | null
          free_consultation?: boolean | null
          government_id_url?: string | null
          government_id_url_pending?: string | null
          has_demo_client?: boolean
          id?: string
          insurance_accepted?: string[] | null
          intensity_level?: string | null
          intent_reasons?: string[] | null
          intent_role?: string | null
          intro_video_url?: string | null
          intro_video_url_pending?: string | null
          is_banned?: boolean
          languages?: string[] | null
          last_active_at?: string | null
          last_assessment_reminder?: string | null
          last_quote_notification?: string | null
          last_reengagement_email?: string | null
          last_streak_reminder?: string | null
          lgbtq_affirming?: boolean | null
          license_number?: string | null
          license_number_pending?: string | null
          licensing_body?: string | null
          licensing_body_pending?: string | null
          life_context?: string[]
          life_context_custom?: string | null
          life_context_updated_at?: string | null
          life_experiences?: NonNullable<Json>
          life_experiences_prompted_at?: string | null
          lifecycle_email_state?: NonNullable<Json>
          location?: string | null
          max_client_age?: number | null
          memberships?: string | null
          messaging_quiet_hours?: Json | null
          min_client_age?: number | null
          moderation_reason?: string | null
          moderation_updated_at?: string | null
          moderation_updated_by?: string | null
          mood_goal_set_at?: string | null
          mood_goal_target?: number | null
          nickname?: string | null
          office_address?: string | null
          onboarding_completed?: boolean | null
          onboarding_goals?: string[] | null
          organization_id?: string | null
          practice_modality?: string | null
          practice_website?: string | null
          preferred_nudge_time?: string | null
          professional_memberships?: string[] | null
          professional_title?: string | null
          professional_title_pending?: string | null
          profile_banner_url?: string | null
          profile_banner_url_pending?: string | null
          profile_changes_rejection_reason?: string | null
          profile_changes_reviewed_at?: string | null
          profile_completeness?: number
          profile_status?: string
          pronouns?: string | null
          public_accepting_clients?: boolean
          public_availability?: string[] | null
          public_availability_pending?: string[] | null
          public_bio?: string | null
          public_bio_pending?: string | null
          public_city?: string | null
          public_client_types?: string[] | null
          public_country?: string | null
          public_display_name?: string | null
          public_fee_amount?: number | null
          public_fee_amount_pending?: number | null
          public_fee_currency?: string | null
          public_focus_areas?: string[]
          public_focus_areas_pending?: string[] | null
          public_good_fit_if?: string[] | null
          public_languages?: string[]
          public_modality?: string | null
          public_photo_url?: string | null
          public_photo_url_pending?: string | null
          public_pronouns?: string | null
          public_qualifications?: string[] | null
          public_region?: string | null
          public_session_format?: string
          public_sliding_scale?: boolean | null
          public_style_descriptors?: string[] | null
          public_what_to_expect?: string | null
          public_years_experience?: number | null
          publications?: string | null
          qualifications?: string | null
          reengagement_email_unsubscribed?: boolean | null
          referral_code?: string | null
          referral_source?: string | null
          registration_number_verified_at?: string | null
          reminder_time?: string | null
          reminder_time_chosen?: boolean
          response_time_hours?: number | null
          review_cadence?:
            | Database["public"]["Enums"]["therapist_review_cadence"]
            | null
          session_fee_max?: number | null
          session_fee_min?: number | null
          session_format?: string | null
          session_formats?: string[] | null
          session_length_minutes?: number | null
          short_bio?: string | null
          show_accreditation_public?: boolean | null
          sliding_scale?: boolean | null
          sliding_scale_note?: string | null
          social_links?: Json | null
          soft_deleted_at?: string | null
          stability_sprint_completed?: boolean | null
          stability_sprint_started_at?: string | null
          strikes_count?: number | null
          support_goals?: string[] | null
          support_preference?: string | null
          suspended_until?: string | null
          therapist_agreement_accepted_at?: string | null
          therapist_available?: boolean | null
          therapist_avatar_url?: string | null
          therapist_avatar_url_pending?: string | null
          therapist_bio?: string | null
          therapist_currency?: string | null
          therapist_fees_note?: string | null
          therapist_fees_note_pending?: string | null
          therapist_hourly_rate?: number | null
          therapist_how_i_work?: string | null
          therapist_how_i_work_pending?: string | null
          therapist_languages?: string[] | null
          therapist_modalities?: string[] | null
          therapist_modalities_pending?: string[] | null
          therapist_quiet_mode?: NonNullable<Json>
          therapist_specialties?: string[] | null
          therapist_tour_completed?: boolean
          therapist_verified?: boolean | null
          therapist_weekly_review_unsubscribed?: boolean
          therapist_welcome_seen_at?: string | null
          therapy_types?: string[] | null
          timezone?: string | null
          tone_preferences?: string[]
          treatment_philosophy?: string | null
          treatment_philosophy_pending?: string | null
          typical_availability?: string | null
          verification_status?: Json | null
          website_url?: string | null
          week4_reflection_answered_at?: string | null
          weekend_availability?: boolean | null
          welcome_message?: string | null
          welcome_message_pending?: string | null
          who_i_work_with?: string | null
          years_experience?: number | null
          years_licensed?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      progress_cards: {
        Row: {
          card_data: NonNullable<Json>
          card_type: string
          created_at: string | null
          id: string
          is_public: boolean | null
          share_token: string | null
          user_id: string
          views_count: number | null
        }
        ComputedFields: never
        Insert: {
          card_data: NonNullable<Json>
          card_type: string
          created_at?: string | null
          id?: string
          is_public?: boolean | null
          share_token?: string | null
          user_id: string
          views_count?: number | null
        }
        Update: {
          card_data?: NonNullable<Json>
          card_type?: string
          created_at?: string | null
          id?: string
          is_public?: boolean | null
          share_token?: string | null
          user_id?: string
          views_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "progress_cards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "client_profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "progress_cards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "progress_cards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "therapist_profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      progress_insight_cache: {
        Row: {
          created_at: string
          day: string
          payload: NonNullable<Json>
          source_hash: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day?: string
          payload?: NonNullable<Json>
          source_hash?: string
          user_id: string
        }
        Update: {
          created_at?: string
          day?: string
          payload?: NonNullable<Json>
          source_hash?: string
          user_id?: string
        }
        Relationships: []
      }
      public_session_requests: {
        Row: {
          context: string | null
          created_at: string
          decline_reason: string | null
          id: string
          preferred_times: string | null
          requester_email: string
          requester_name: string
          responded_at: string | null
          status: string
          therapist_user_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          context?: string | null
          created_at?: string
          decline_reason?: string | null
          id?: string
          preferred_times?: string | null
          requester_email: string
          requester_name: string
          responded_at?: string | null
          status?: string
          therapist_user_id: string
          updated_at?: string
        }
        Update: {
          context?: string | null
          created_at?: string
          decline_reason?: string | null
          id?: string
          preferred_times?: string | null
          requester_email?: string
          requester_name?: string
          responded_at?: string | null
          status?: string
          therapist_user_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "public_session_requests_therapist_user_id_fkey"
            columns: ["therapist_user_id"]
            isOneToOne: false
            referencedRelation: "client_profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "public_session_requests_therapist_user_id_fkey"
            columns: ["therapist_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "public_session_requests_therapist_user_id_fkey"
            columns: ["therapist_user_id"]
            isOneToOne: false
            referencedRelation: "therapist_profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      pulse_prompts: {
        Row: {
          answer_scale: number | null
          answer_text: string | null
          answered_at: string | null
          conversation_id: string | null
          created_at: string
          dimension: string | null
          dismissed_at: string | null
          expires_at: string
          followup_action_key: string | null
          id: string
          kind: string
          parent_response_id: string | null
          prompt_key: string
          prompt_text: string
          scale_high_label: string | null
          scale_low_label: string | null
          scale_max: number
          scale_min: number
          scheduled_for: string
          sent_at: string | null
          step: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answer_scale?: number | null
          answer_text?: string | null
          answered_at?: string | null
          conversation_id?: string | null
          created_at?: string
          dimension?: string | null
          dismissed_at?: string | null
          expires_at?: string
          followup_action_key?: string | null
          id?: string
          kind?: string
          parent_response_id?: string | null
          prompt_key: string
          prompt_text: string
          scale_high_label?: string | null
          scale_low_label?: string | null
          scale_max?: number
          scale_min?: number
          scheduled_for?: string
          sent_at?: string | null
          step?: number
          user_id: string
        }
        Update: {
          answer_scale?: number | null
          answer_text?: string | null
          answered_at?: string | null
          conversation_id?: string | null
          created_at?: string
          dimension?: string | null
          dismissed_at?: string | null
          expires_at?: string
          followup_action_key?: string | null
          id?: string
          kind?: string
          parent_response_id?: string | null
          prompt_key?: string
          prompt_text?: string
          scale_high_label?: string | null
          scale_low_label?: string | null
          scale_max?: number
          scale_min?: number
          scheduled_for?: string
          sent_at?: string | null
          step?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pulse_prompts_parent_response_id_fkey"
            columns: ["parent_response_id"]
            isOneToOne: false
            referencedRelation: "pulse_responses"
            referencedColumns: ["id"]
          },
        ]
      }
      pulse_responses: {
        Row: {
          answer_label: string | null
          answer_tags: string[] | null
          answer_value: number | null
          conversation_id: string
          created_at: string
          id: string
          mood_int: number | null
          prompt_id: string | null
          question: string
          question_key: string
          recovery_score: number | null
          related_checkin_id: string | null
          step: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answer_label?: string | null
          answer_tags?: string[] | null
          answer_value?: number | null
          conversation_id: string
          created_at?: string
          id?: string
          mood_int?: number | null
          prompt_id?: string | null
          question: string
          question_key: string
          recovery_score?: number | null
          related_checkin_id?: string | null
          step?: number
          user_id: string
        }
        Update: {
          answer_label?: string | null
          answer_tags?: string[] | null
          answer_value?: number | null
          conversation_id?: string
          created_at?: string
          id?: string
          mood_int?: number | null
          prompt_id?: string | null
          question?: string
          question_key?: string
          recovery_score?: number | null
          related_checkin_id?: string | null
          step?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pulse_responses_prompt_id_fkey"
            columns: ["prompt_id"]
            isOneToOne: false
            referencedRelation: "pulse_prompts"
            referencedColumns: ["id"]
          },
        ]
      }
      pulse_settings: {
        Row: {
          created_at: string
          frequency: string
          id: string
          push_enabled: boolean
          quiet_end_hour: number
          quiet_start_hour: number
          timezone: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          frequency?: string
          id?: string
          push_enabled?: boolean
          quiet_end_hour?: number
          quiet_start_hour?: number
          timezone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          frequency?: string
          id?: string
          push_enabled?: boolean
          quiet_end_hour?: number
          quiet_start_hour?: number
          timezone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string | null
          endpoint: string
          id: string
          p256dh: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string | null
          endpoint: string
          id?: string
          p256dh: string
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string | null
          endpoint?: string
          id?: string
          p256dh?: string
          user_id?: string
        }
        Relationships: []
      }
      rate_limit: {
        Row: {
          count: number
          key: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          key: string
          window_start: string
        }
        Update: {
          count?: number
          key?: string
          window_start?: string
        }
        Relationships: []
      }
      reading_translations: {
        Row: {
          created_at: string
          language: string
          source_hash: string
          translation: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          language: string
          source_hash: string
          translation: string
        }
        Update: {
          created_at?: string
          language?: string
          source_hash?: string
          translation?: string
        }
        Relationships: []
      }
      referral_rewards: {
        Row: {
          created_at: string | null
          expires_at: string
          id: string
          premium_days: number
          reward_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          expires_at: string
          id?: string
          premium_days?: number
          reward_type: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          expires_at?: string
          id?: string
          premium_days?: number
          reward_type?: string
          user_id?: string
        }
        Relationships: []
      }
      referrals: {
        Row: {
          converted_at: string | null
          created_at: string | null
          id: string
          referral_code: string
          referred_id: string | null
          referrer_id: string
          reward_days_granted: number | null
          status: string
        }
        ComputedFields: never
        Insert: {
          converted_at?: string | null
          created_at?: string | null
          id?: string
          referral_code: string
          referred_id?: string | null
          referrer_id: string
          reward_days_granted?: number | null
          status?: string
        }
        Update: {
          converted_at?: string | null
          created_at?: string | null
          id?: string
          referral_code?: string
          referred_id?: string | null
          referrer_id?: string
          reward_days_granted?: number | null
          status?: string
        }
        Relationships: []
      }
      reflections: {
        Row: {
          a1: string
          a2: string | null
          check_in_id: string | null
          created_at: string
          emotions: string[] | null
          id: string
          insight_body: string | null
          mood_at_time: number | null
          notice_key: string | null
          notice_kind: string | null
          q1: string
          q2: string | null
          recovery_delta: number | null
          session_summary_include: boolean
          shared_with_therapist: boolean
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          a1: string
          a2?: string | null
          check_in_id?: string | null
          created_at?: string
          emotions?: string[] | null
          id?: string
          insight_body?: string | null
          mood_at_time?: number | null
          notice_key?: string | null
          notice_kind?: string | null
          q1: string
          q2?: string | null
          recovery_delta?: number | null
          session_summary_include?: boolean
          shared_with_therapist?: boolean
          title?: string
          user_id: string
        }
        Update: {
          a1?: string
          a2?: string | null
          check_in_id?: string | null
          created_at?: string
          emotions?: string[] | null
          id?: string
          insight_body?: string | null
          mood_at_time?: number | null
          notice_key?: string | null
          notice_kind?: string | null
          q1?: string
          q2?: string | null
          recovery_delta?: number | null
          session_summary_include?: boolean
          shared_with_therapist?: boolean
          title?: string
          user_id?: string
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
        ComputedFields: never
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
      retention_log: {
        Row: {
          action: string
          details: Json | null
          id: string
          occurred_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          details?: Json | null
          id?: string
          occurred_at?: string
          user_id?: string | null
        }
        Update: {
          action?: string
          details?: Json | null
          id?: string
          occurred_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      risk_flags: {
        Row: {
          checkin_id: string | null
          created_at: string | null
          id: string
          reason: string
          resolution_notes: string | null
          resolved: boolean | null
          resolved_at: string | null
          resolved_by: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          checkin_id?: string | null
          created_at?: string | null
          id?: string
          reason: string
          resolution_notes?: string | null
          resolved?: boolean | null
          resolved_at?: string | null
          resolved_by?: string | null
          user_id: string
        }
        Update: {
          checkin_id?: string | null
          created_at?: string | null
          id?: string
          reason?: string
          resolution_notes?: string | null
          resolved?: boolean | null
          resolved_at?: string | null
          resolved_by?: string | null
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
          {
            foreignKeyName: "risk_flags_checkin_id_fkey"
            columns: ["checkin_id"]
            isOneToOne: false
            referencedRelation: "therapist_shared_check_ins"
            referencedColumns: ["id"]
          },
        ]
      }
      safeguarding_alerts: {
        Row: {
          client_user_id: string
          created_at: string
          id: string
          note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          source: string
          therapist_user_id: string
        }
        ComputedFields: never
        Insert: {
          client_user_id: string
          created_at?: string
          id?: string
          note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source?: string
          therapist_user_id: string
        }
        Update: {
          client_user_id?: string
          created_at?: string
          id?: string
          note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source?: string
          therapist_user_id?: string
        }
        Relationships: []
      }
      session_agenda_items: {
        Row: {
          author_user_id: string
          created_at: string
          discussed: boolean
          id: string
          source: string
          text: string
          therapist_client_id: string
        }
        ComputedFields: never
        Insert: {
          author_user_id: string
          created_at?: string
          discussed?: boolean
          id?: string
          source?: string
          text: string
          therapist_client_id: string
        }
        Update: {
          author_user_id?: string
          created_at?: string
          discussed?: boolean
          id?: string
          source?: string
          text?: string
          therapist_client_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_agenda_items_author_user_id_fkey"
            columns: ["author_user_id"]
            isOneToOne: false
            referencedRelation: "client_profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_agenda_items_author_user_id_fkey"
            columns: ["author_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_agenda_items_author_user_id_fkey"
            columns: ["author_user_id"]
            isOneToOne: false
            referencedRelation: "therapist_profiles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_agenda_items_therapist_client_id_fkey"
            columns: ["therapist_client_id"]
            isOneToOne: false
            referencedRelation: "therapist_clients"
            referencedColumns: ["id"]
          },
        ]
      }
      session_charges: {
        Row: {
          amount: number
          client_id: string
          cpt_code: string | null
          created_at: string
          currency: string
          diagnosis_code: string | null
          id: string
          notes: string | null
          paid_at: string | null
          paid_status: string
          paid_via: string | null
          refund_reason: string | null
          refunded_at: string | null
          request_note: string | null
          request_rescheduled_from: string | null
          request_time: string | null
          session_date: string
          session_request_id: string | null
          slot_index: number | null
          slot_proposal_id: string | null
          stripe_checkout_session_id: string | null
          therapist_client_id: string | null
          therapist_id: string
          updated_at: string
          video_session_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          client_id: string
          cpt_code?: string | null
          created_at?: string
          currency?: string
          diagnosis_code?: string | null
          id?: string
          notes?: string | null
          paid_at?: string | null
          paid_status?: string
          paid_via?: string | null
          refund_reason?: string | null
          refunded_at?: string | null
          request_note?: string | null
          request_rescheduled_from?: string | null
          request_time?: string | null
          session_date: string
          session_request_id?: string | null
          slot_index?: number | null
          slot_proposal_id?: string | null
          stripe_checkout_session_id?: string | null
          therapist_client_id?: string | null
          therapist_id: string
          updated_at?: string
          video_session_id?: string | null
        }
        Update: {
          amount?: number
          client_id?: string
          cpt_code?: string | null
          created_at?: string
          currency?: string
          diagnosis_code?: string | null
          id?: string
          notes?: string | null
          paid_at?: string | null
          paid_status?: string
          paid_via?: string | null
          refund_reason?: string | null
          refunded_at?: string | null
          request_note?: string | null
          request_rescheduled_from?: string | null
          request_time?: string | null
          session_date?: string
          session_request_id?: string | null
          slot_index?: number | null
          slot_proposal_id?: string | null
          stripe_checkout_session_id?: string | null
          therapist_client_id?: string | null
          therapist_id?: string
          updated_at?: string
          video_session_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "session_charges_session_request_id_fkey"
            columns: ["session_request_id"]
            isOneToOne: false
            referencedRelation: "session_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_charges_slot_proposal_id_fkey"
            columns: ["slot_proposal_id"]
            isOneToOne: false
            referencedRelation: "session_slot_proposals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_charges_therapist_client_id_fkey"
            columns: ["therapist_client_id"]
            isOneToOne: false
            referencedRelation: "therapist_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_charges_video_session_id_fkey"
            columns: ["video_session_id"]
            isOneToOne: false
            referencedRelation: "therapist_client_video_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      session_requests: {
        Row: {
          client_note: string | null
          created_at: string | null
          id: string
          is_free_consultation: boolean
          proposed_time: string
          requested_by: string
          rescheduled_from_id: string | null
          responded_at: string | null
          status: string
          therapist_client_id: string
          therapist_note: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          client_note?: string | null
          created_at?: string | null
          id?: string
          is_free_consultation?: boolean
          proposed_time: string
          requested_by: string
          rescheduled_from_id?: string | null
          responded_at?: string | null
          status?: string
          therapist_client_id: string
          therapist_note?: string | null
          updated_at?: string | null
        }
        Update: {
          client_note?: string | null
          created_at?: string | null
          id?: string
          is_free_consultation?: boolean
          proposed_time?: string
          requested_by?: string
          rescheduled_from_id?: string | null
          responded_at?: string | null
          status?: string
          therapist_client_id?: string
          therapist_note?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "session_requests_rescheduled_from_id_fkey"
            columns: ["rescheduled_from_id"]
            isOneToOne: false
            referencedRelation: "session_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_requests_therapist_client_id_fkey"
            columns: ["therapist_client_id"]
            isOneToOne: false
            referencedRelation: "therapist_clients"
            referencedColumns: ["id"]
          },
        ]
      }
      session_slot_proposals: {
        Row: {
          accepted_slot_index: number | null
          created_at: string | null
          duration_minutes: number
          expires_at: string | null
          fee_currency: string
          id: string
          message: string | null
          proposed_by: string
          session_fee: number | null
          slot_1: string
          slot_2: string | null
          slot_3: string | null
          status: string
          therapist_client_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_slot_index?: number | null
          created_at?: string | null
          duration_minutes?: number
          expires_at?: string | null
          fee_currency?: string
          id?: string
          message?: string | null
          proposed_by: string
          session_fee?: number | null
          slot_1: string
          slot_2?: string | null
          slot_3?: string | null
          status?: string
          therapist_client_id: string
        }
        Update: {
          accepted_slot_index?: number | null
          created_at?: string | null
          duration_minutes?: number
          expires_at?: string | null
          fee_currency?: string
          id?: string
          message?: string | null
          proposed_by?: string
          session_fee?: number | null
          slot_1?: string
          slot_2?: string | null
          slot_3?: string | null
          status?: string
          therapist_client_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_slot_proposals_therapist_client_id_fkey"
            columns: ["therapist_client_id"]
            isOneToOne: false
            referencedRelation: "therapist_clients"
            referencedColumns: ["id"]
          },
        ]
      }
      session_summaries: {
        Row: {
          client_user_id: string
          created_at: string
          generated_at: string
          id: string
          metrics: NonNullable<Json>
          period_end: string
          period_start: string
          shared_entry_ids: string[]
          suggested_topics: string[]
          therapist_user_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_user_id: string
          created_at?: string
          generated_at?: string
          id?: string
          metrics?: NonNullable<Json>
          period_end: string
          period_start: string
          shared_entry_ids?: string[]
          suggested_topics?: string[]
          therapist_user_id: string
          updated_at?: string
        }
        Update: {
          client_user_id?: string
          created_at?: string
          generated_at?: string
          id?: string
          metrics?: NonNullable<Json>
          period_end?: string
          period_start?: string
          shared_entry_ids?: string[]
          suggested_topics?: string[]
          therapist_user_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      shared_item_views: {
        Row: {
          client_id: string
          created_at: string
          id: string
          item_id: string
          item_type: string
          therapist_id: string
          viewed_at: string
        }
        ComputedFields: never
        Insert: {
          client_id: string
          created_at?: string
          id?: string
          item_id: string
          item_type: string
          therapist_id: string
          viewed_at?: string
        }
        Update: {
          client_id?: string
          created_at?: string
          id?: string
          item_id?: string
          item_type?: string
          therapist_id?: string
          viewed_at?: string
        }
        Relationships: []
      }
      signup_attributions: {
        Row: {
          created_at: string
          landing_path: string | null
          provider: string | null
          referrer: string | null
          source_label: string | null
          user_id: string
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          landing_path?: string | null
          provider?: string | null
          referrer?: string | null
          source_label?: string | null
          user_id: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Update: {
          created_at?: string
          landing_path?: string | null
          provider?: string | null
          referrer?: string | null
          source_label?: string | null
          user_id?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Relationships: []
      }
      skill_confidence_ratings: {
        Row: {
          confidence_level: number
          id: string
          rated_at: string
          skill_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          confidence_level: number
          id?: string
          rated_at?: string
          skill_id: string
          user_id: string
        }
        Update: {
          confidence_level?: number
          id?: string
          rated_at?: string
          skill_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "skill_confidence_ratings_skill_id_fkey"
            columns: ["skill_id"]
            isOneToOne: false
            referencedRelation: "skill_library"
            referencedColumns: ["id"]
          },
        ]
      }
      skill_library: {
        Row: {
          category: string
          created_at: string
          description: string
          difficulty: string
          duration_minutes: number
          icon: string | null
          id: string
          instructions: string
          is_active: boolean
          name: string
          track_id: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          description: string
          difficulty?: string
          duration_minutes?: number
          icon?: string | null
          id?: string
          instructions: string
          is_active?: boolean
          name: string
          track_id?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          difficulty?: string
          duration_minutes?: number
          icon?: string | null
          id?: string
          instructions?: string
          is_active?: boolean
          name?: string
          track_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "skill_library_track_id_fkey"
            columns: ["track_id"]
            isOneToOne: false
            referencedRelation: "tracks"
            referencedColumns: ["id"]
          },
        ]
      }
      skill_practice_log: {
        Row: {
          confidence_rating: number | null
          duration_seconds: number | null
          id: string
          notes: string | null
          practiced_at: string
          skill_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          confidence_rating?: number | null
          duration_seconds?: number | null
          id?: string
          notes?: string | null
          practiced_at?: string
          skill_id: string
          user_id: string
        }
        Update: {
          confidence_rating?: number | null
          duration_seconds?: number | null
          id?: string
          notes?: string | null
          practiced_at?: string
          skill_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "skill_practice_log_skill_id_fkey"
            columns: ["skill_id"]
            isOneToOne: false
            referencedRelation: "skill_library"
            referencedColumns: ["id"]
          },
        ]
      }
      skill_practice_streaks: {
        Row: {
          current_streak: number
          last_practice_date: string | null
          longest_streak: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          current_streak?: number
          last_practice_date?: string | null
          longest_streak?: number
          user_id: string
        }
        Update: {
          current_streak?: number
          last_practice_date?: string | null
          longest_streak?: number
          user_id?: string
        }
        Relationships: []
      }
      spiral_followups: {
        Row: {
          created_at: string | null
          id: string
          notify_at: string
          responded_at: string | null
          response: string | null
          spiral_session_id: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          notify_at: string
          responded_at?: string | null
          response?: string | null
          spiral_session_id?: string | null
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          notify_at?: string
          responded_at?: string | null
          response?: string | null
          spiral_session_id?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "spiral_followups_spiral_session_id_fkey"
            columns: ["spiral_session_id"]
            isOneToOne: false
            referencedRelation: "spiral_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      spiral_sessions: {
        Row: {
          completed_at: string | null
          created_at: string
          custom_trigger: string | null
          duration_seconds: number | null
          id: string
          looped_back: boolean | null
          reflection_learning: string | null
          reflection_most_helpful: string | null
          selected_action: string | null
          situation_type: string | null
          started_at: string
          state_stabilised: boolean | null
          thought_dump: string | null
          trigger_tags: string[] | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          custom_trigger?: string | null
          duration_seconds?: number | null
          id?: string
          looped_back?: boolean | null
          reflection_learning?: string | null
          reflection_most_helpful?: string | null
          selected_action?: string | null
          situation_type?: string | null
          started_at?: string
          state_stabilised?: boolean | null
          thought_dump?: string | null
          trigger_tags?: string[] | null
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          custom_trigger?: string | null
          duration_seconds?: number | null
          id?: string
          looped_back?: boolean | null
          reflection_learning?: string | null
          reflection_most_helpful?: string | null
          selected_action?: string | null
          situation_type?: string | null
          started_at?: string
          state_stabilised?: boolean | null
          thought_dump?: string | null
          trigger_tags?: string[] | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "spiral_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "client_profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "spiral_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "spiral_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "therapist_profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      stability_sprint_progress: {
        Row: {
          completed_at: string | null
          created_at: string | null
          day_number: number
          id: string
          reflection_notes: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string | null
          day_number: number
          id?: string
          reflection_notes?: string | null
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string | null
          day_number?: number
          id?: string
          reflection_notes?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stability_sprint_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "client_profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stability_sprint_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stability_sprint_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "therapist_profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_status: {
        Row: {
          created_at: string | null
          id: string
          is_subscribed: boolean | null
          product_id: string | null
          stripe_customer_id: string | null
          subscription_end: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          is_subscribed?: boolean | null
          product_id?: string | null
          stripe_customer_id?: string | null
          subscription_end?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_subscribed?: boolean | null
          product_id?: string | null
          stripe_customer_id?: string | null
          subscription_end?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      support_ticket_messages: {
        Row: {
          body: string
          created_at: string
          id: string
          sender_id: string
          sender_role: string
          ticket_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          sender_id: string
          sender_role: string
          ticket_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          sender_id?: string
          sender_role?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_ticket_messages_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          category: string
          created_at: string
          id: string
          status: string
          subject: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          id?: string
          status?: string
          subject: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          status?: string
          subject?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      thera_discoveries: {
        Row: {
          body: string
          certainty: string
          confidence: number
          created_at: string
          dismissed: boolean
          evidence: NonNullable<Json>
          id: string
          kind: string
          surfaced_at: string | null
          user_id: string
          user_marked_inaccurate: boolean
          week_of: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          certainty?: string
          confidence?: number
          created_at?: string
          dismissed?: boolean
          evidence?: NonNullable<Json>
          id?: string
          kind: string
          surfaced_at?: string | null
          user_id: string
          user_marked_inaccurate?: boolean
          week_of?: string | null
        }
        Update: {
          body?: string
          certainty?: string
          confidence?: number
          created_at?: string
          dismissed?: boolean
          evidence?: NonNullable<Json>
          id?: string
          kind?: string
          surfaced_at?: string | null
          user_id?: string
          user_marked_inaccurate?: boolean
          week_of?: string | null
        }
        Relationships: []
      }
      thera_plus_subscriptions: {
        Row: {
          current_period_end: string | null
          status: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          current_period_end?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          current_period_end?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      theralink_notices_dismissed: {
        Row: {
          dismissed_at: string
          id: string
          notice_key: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          dismissed_at?: string
          id?: string
          notice_key: string
          user_id: string
        }
        Update: {
          dismissed_at?: string
          id?: string
          notice_key?: string
          user_id?: string
        }
        Relationships: []
      }
      theralink_notices_surfaced: {
        Row: {
          id: string
          notice_key: string
          surfaced_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          notice_key: string
          surfaced_at?: string
          user_id: string
        }
        Update: {
          id?: string
          notice_key?: string
          surfaced_at?: string
          user_id?: string
        }
        Relationships: []
      }
      therapist_application_asks: {
        Row: {
          application_id: string
          asked_at: string
          asked_by: string | null
          items: string[]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          application_id: string
          asked_at?: string
          asked_by?: string | null
          items: string[]
          user_id: string
        }
        Update: {
          application_id?: string
          asked_at?: string
          asked_by?: string | null
          items?: string[]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "therapist_application_asks_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: true
            referencedRelation: "therapist_applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_application_asks_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: true
            referencedRelation: "therapist_applications_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      therapist_applications: {
        Row: {
          accessibility_notes: string | null
          additional_certifications: string | null
          attachment_urls: string[] | null
          availability_summary: string | null
          availability_windows: NonNullable<Json>
          awards: string | null
          banner_url: string | null
          bio: string | null
          calendar_preferences: string | null
          cancellation_policy: string | null
          country: string | null
          cultural_expertise: string[] | null
          currency: string | null
          degree: string | null
          education: string | null
          evening_availability: boolean | null
          faith_based: boolean | null
          first_session_expectations: string | null
          free_consultation: boolean | null
          full_name: string | null
          government_id_url: string | null
          graduation_year: number | null
          headshot_url: string | null
          hourly_rate: number | null
          id: string
          institution: string | null
          insurance_accepted: string[] | null
          intro_video_url: string | null
          languages: string[] | null
          lgbtq_affirming: boolean | null
          license_expiry: string | null
          license_number: string | null
          license_state: string | null
          license_type: string | null
          licensing_body: string | null
          max_client_age: number | null
          memberships: string | null
          min_client_age: number | null
          modalities: string[] | null
          office_address: string | null
          phone: string | null
          professional_title: string | null
          pronouns: string | null
          publications: string | null
          rejection_reason: string | null
          response_time_hours: number | null
          reviewed_at: string | null
          reviewed_by: string | null
          session_formats: string[] | null
          session_length_minutes: number | null
          sliding_scale: boolean | null
          sliding_scale_note: string | null
          social_links: Json | null
          specialties: string[] | null
          status: string
          submitted_at: string | null
          therapy_types: string[] | null
          timezone: string | null
          treatment_philosophy: string | null
          user_id: string
          website: string | null
          weekend_availability: boolean | null
          welcome_message: string | null
          who_i_work_with: string | null
          years_experience: number | null
          years_licensed: number | null
        }
        ComputedFields: never
        Insert: {
          accessibility_notes?: string | null
          additional_certifications?: string | null
          attachment_urls?: string[] | null
          availability_summary?: string | null
          availability_windows?: NonNullable<Json>
          awards?: string | null
          banner_url?: string | null
          bio?: string | null
          calendar_preferences?: string | null
          cancellation_policy?: string | null
          country?: string | null
          cultural_expertise?: string[] | null
          currency?: string | null
          degree?: string | null
          education?: string | null
          evening_availability?: boolean | null
          faith_based?: boolean | null
          first_session_expectations?: string | null
          free_consultation?: boolean | null
          full_name?: string | null
          government_id_url?: string | null
          graduation_year?: number | null
          headshot_url?: string | null
          hourly_rate?: number | null
          id?: string
          institution?: string | null
          insurance_accepted?: string[] | null
          intro_video_url?: string | null
          languages?: string[] | null
          lgbtq_affirming?: boolean | null
          license_expiry?: string | null
          license_number?: string | null
          license_state?: string | null
          license_type?: string | null
          licensing_body?: string | null
          max_client_age?: number | null
          memberships?: string | null
          min_client_age?: number | null
          modalities?: string[] | null
          office_address?: string | null
          phone?: string | null
          professional_title?: string | null
          pronouns?: string | null
          publications?: string | null
          rejection_reason?: string | null
          response_time_hours?: number | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          session_formats?: string[] | null
          session_length_minutes?: number | null
          sliding_scale?: boolean | null
          sliding_scale_note?: string | null
          social_links?: Json | null
          specialties?: string[] | null
          status?: string
          submitted_at?: string | null
          therapy_types?: string[] | null
          timezone?: string | null
          treatment_philosophy?: string | null
          user_id: string
          website?: string | null
          weekend_availability?: boolean | null
          welcome_message?: string | null
          who_i_work_with?: string | null
          years_experience?: number | null
          years_licensed?: number | null
        }
        Update: {
          accessibility_notes?: string | null
          additional_certifications?: string | null
          attachment_urls?: string[] | null
          availability_summary?: string | null
          availability_windows?: NonNullable<Json>
          awards?: string | null
          banner_url?: string | null
          bio?: string | null
          calendar_preferences?: string | null
          cancellation_policy?: string | null
          country?: string | null
          cultural_expertise?: string[] | null
          currency?: string | null
          degree?: string | null
          education?: string | null
          evening_availability?: boolean | null
          faith_based?: boolean | null
          first_session_expectations?: string | null
          free_consultation?: boolean | null
          full_name?: string | null
          government_id_url?: string | null
          graduation_year?: number | null
          headshot_url?: string | null
          hourly_rate?: number | null
          id?: string
          institution?: string | null
          insurance_accepted?: string[] | null
          intro_video_url?: string | null
          languages?: string[] | null
          lgbtq_affirming?: boolean | null
          license_expiry?: string | null
          license_number?: string | null
          license_state?: string | null
          license_type?: string | null
          licensing_body?: string | null
          max_client_age?: number | null
          memberships?: string | null
          min_client_age?: number | null
          modalities?: string[] | null
          office_address?: string | null
          phone?: string | null
          professional_title?: string | null
          pronouns?: string | null
          publications?: string | null
          rejection_reason?: string | null
          response_time_hours?: number | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          session_formats?: string[] | null
          session_length_minutes?: number | null
          sliding_scale?: boolean | null
          sliding_scale_note?: string | null
          social_links?: Json | null
          specialties?: string[] | null
          status?: string
          submitted_at?: string | null
          therapy_types?: string[] | null
          timezone?: string | null
          treatment_philosophy?: string | null
          user_id?: string
          website?: string | null
          weekend_availability?: boolean | null
          welcome_message?: string | null
          who_i_work_with?: string | null
          years_experience?: number | null
          years_licensed?: number | null
        }
        Relationships: []
      }
      therapist_assignments: {
        Row: {
          assignment_id: string | null
          assignment_type: string
          client_id: string
          client_notes: string | null
          completed_at: string | null
          created_at: string | null
          due_date: string | null
          due_reminder_sent_at: string | null
          id: string
          instructions: string | null
          personal_note: string | null
          resource_url: string | null
          status: string
          suggestion_target: string | null
          suggestion_type: string | null
          therapist_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          assignment_id?: string | null
          assignment_type: string
          client_id: string
          client_notes?: string | null
          completed_at?: string | null
          created_at?: string | null
          due_date?: string | null
          due_reminder_sent_at?: string | null
          id?: string
          instructions?: string | null
          personal_note?: string | null
          resource_url?: string | null
          status?: string
          suggestion_target?: string | null
          suggestion_type?: string | null
          therapist_id: string
          title: string
        }
        Update: {
          assignment_id?: string | null
          assignment_type?: string
          client_id?: string
          client_notes?: string | null
          completed_at?: string | null
          created_at?: string | null
          due_date?: string | null
          due_reminder_sent_at?: string | null
          id?: string
          instructions?: string | null
          personal_note?: string | null
          resource_url?: string | null
          status?: string
          suggestion_target?: string | null
          suggestion_type?: string | null
          therapist_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "therapist_assignments_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "client_profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_assignments_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_assignments_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "therapist_profiles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_assignments_therapist_id_fkey"
            columns: ["therapist_id"]
            isOneToOne: false
            referencedRelation: "client_profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_assignments_therapist_id_fkey"
            columns: ["therapist_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_assignments_therapist_id_fkey"
            columns: ["therapist_id"]
            isOneToOne: false
            referencedRelation: "therapist_profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      therapist_availability_slots: {
        Row: {
          created_at: string | null
          day_of_week: number
          end_time: string
          id: string
          is_active: boolean | null
          start_time: string
          therapist_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          day_of_week: number
          end_time: string
          id?: string
          is_active?: boolean | null
          start_time: string
          therapist_id: string
        }
        Update: {
          created_at?: string | null
          day_of_week?: number
          end_time?: string
          id?: string
          is_active?: boolean | null
          start_time?: string
          therapist_id?: string
        }
        Relationships: []
      }
      therapist_billing_profiles: {
        Row: {
          created_at: string
          license_number: string | null
          license_state: string | null
          npi: string | null
          practice_address: string | null
          practice_name: string | null
          practice_phone: string | null
          taxonomy_code: string | null
          therapist_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          license_number?: string | null
          license_state?: string | null
          npi?: string | null
          practice_address?: string | null
          practice_name?: string | null
          practice_phone?: string | null
          taxonomy_code?: string | null
          therapist_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          license_number?: string | null
          license_state?: string | null
          npi?: string | null
          practice_address?: string | null
          practice_name?: string | null
          practice_phone?: string | null
          taxonomy_code?: string | null
          therapist_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      therapist_calendar_feeds: {
        Row: {
          created_at: string
          rotated_at: string | null
          therapist_user_id: string
          token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          rotated_at?: string | null
          therapist_user_id: string
          token?: string
        }
        Update: {
          created_at?: string
          rotated_at?: string | null
          therapist_user_id?: string
          token?: string
        }
        Relationships: []
      }
      therapist_client_messages: {
        Row: {
          content: string
          created_at: string | null
          id: string
          is_demo: boolean
          kind: string
          read_at: string | null
          risk_flagged: boolean
          risk_terms: string[]
          sender_id: string
          therapist_client_id: string
          unread_email_sent_at: string | null
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string | null
          id?: string
          is_demo?: boolean
          kind?: string
          read_at?: string | null
          risk_flagged?: boolean
          risk_terms?: string[]
          sender_id: string
          therapist_client_id: string
          unread_email_sent_at?: string | null
        }
        Update: {
          content?: string
          created_at?: string | null
          id?: string
          is_demo?: boolean
          kind?: string
          read_at?: string | null
          risk_flagged?: boolean
          risk_terms?: string[]
          sender_id?: string
          therapist_client_id?: string
          unread_email_sent_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "therapist_client_messages_therapist_client_id_fkey"
            columns: ["therapist_client_id"]
            isOneToOne: false
            referencedRelation: "therapist_clients"
            referencedColumns: ["id"]
          },
        ]
      }
      therapist_client_private_details: {
        Row: {
          details: NonNullable<Json>
          therapist_client_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          details?: NonNullable<Json>
          therapist_client_id: string
          updated_at?: string
        }
        Update: {
          details?: NonNullable<Json>
          therapist_client_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "therapist_client_private_details_therapist_client_id_fkey"
            columns: ["therapist_client_id"]
            isOneToOne: true
            referencedRelation: "therapist_clients"
            referencedColumns: ["id"]
          },
        ]
      }
      therapist_client_video_sessions: {
        Row: {
          calendar_event_id: string | null
          created_at: string | null
          created_by: string
          duration_minutes: number | null
          id: string
          is_demo: boolean
          is_free_consultation: boolean
          join_url: string | null
          notes: string | null
          reminder_sent_at: string | null
          room_name: string
          scheduled_for: string
          status: string | null
          therapist_client_id: string
        }
        ComputedFields: never
        Insert: {
          calendar_event_id?: string | null
          created_at?: string | null
          created_by: string
          duration_minutes?: number | null
          id?: string
          is_demo?: boolean
          is_free_consultation?: boolean
          join_url?: string | null
          notes?: string | null
          reminder_sent_at?: string | null
          room_name: string
          scheduled_for: string
          status?: string | null
          therapist_client_id: string
        }
        Update: {
          calendar_event_id?: string | null
          created_at?: string | null
          created_by?: string
          duration_minutes?: number | null
          id?: string
          is_demo?: boolean
          is_free_consultation?: boolean
          join_url?: string | null
          notes?: string | null
          reminder_sent_at?: string | null
          room_name?: string
          scheduled_for?: string
          status?: string | null
          therapist_client_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "therapist_client_video_sessions_therapist_client_id_fkey"
            columns: ["therapist_client_id"]
            isOneToOne: false
            referencedRelation: "therapist_clients"
            referencedColumns: ["id"]
          },
        ]
      }
      therapist_clients: {
        Row: {
          client_user_id: string | null
          connected_at: string | null
          created_at: string | null
          external_client_id: string | null
          id: string
          invited_at: string | null
          is_demo: boolean
          is_locked_by_billing: boolean
          messaging_disabled: boolean
          review_cadence_override:
            | Database["public"]["Enums"]["therapist_review_cadence"]
            | null
          settings: Json | null
          shares_history: boolean
          sharing_default_by_therapist: boolean
          status: string
          therapist_user_id: string
          welcome_sent_at: string | null
        }
        ComputedFields: never
        Insert: {
          client_user_id?: string | null
          connected_at?: string | null
          created_at?: string | null
          external_client_id?: string | null
          id?: string
          invited_at?: string | null
          is_demo?: boolean
          is_locked_by_billing?: boolean
          messaging_disabled?: boolean
          review_cadence_override?:
            | Database["public"]["Enums"]["therapist_review_cadence"]
            | null
          settings?: Json | null
          shares_history?: boolean
          sharing_default_by_therapist?: boolean
          status?: string
          therapist_user_id: string
          welcome_sent_at?: string | null
        }
        Update: {
          client_user_id?: string | null
          connected_at?: string | null
          created_at?: string | null
          external_client_id?: string | null
          id?: string
          invited_at?: string | null
          is_demo?: boolean
          is_locked_by_billing?: boolean
          messaging_disabled?: boolean
          review_cadence_override?:
            | Database["public"]["Enums"]["therapist_review_cadence"]
            | null
          settings?: Json | null
          shares_history?: boolean
          sharing_default_by_therapist?: boolean
          status?: string
          therapist_user_id?: string
          welcome_sent_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "therapist_clients_client_user_id_fkey"
            columns: ["client_user_id"]
            isOneToOne: false
            referencedRelation: "client_profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_clients_client_user_id_fkey"
            columns: ["client_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_clients_client_user_id_fkey"
            columns: ["client_user_id"]
            isOneToOne: false
            referencedRelation: "therapist_profiles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_clients_external_client_id_fkey"
            columns: ["external_client_id"]
            isOneToOne: false
            referencedRelation: "external_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_clients_therapist_user_id_fkey"
            columns: ["therapist_user_id"]
            isOneToOne: false
            referencedRelation: "client_profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_clients_therapist_user_id_fkey"
            columns: ["therapist_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_clients_therapist_user_id_fkey"
            columns: ["therapist_user_id"]
            isOneToOne: false
            referencedRelation: "therapist_profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      therapist_coping_plans: {
        Row: {
          calming_places: string | null
          client_user_id: string
          coping_steps: string | null
          created_at: string
          id: string
          people_to_contact: string | null
          professional_contacts: string | null
          reasons_to_keep_going: string | null
          safer_space: string | null
          therapist_user_id: string
          updated_at: string
          warning_signs: string | null
        }
        ComputedFields: never
        Insert: {
          calming_places?: string | null
          client_user_id: string
          coping_steps?: string | null
          created_at?: string
          id?: string
          people_to_contact?: string | null
          professional_contacts?: string | null
          reasons_to_keep_going?: string | null
          safer_space?: string | null
          therapist_user_id: string
          updated_at?: string
          warning_signs?: string | null
        }
        Update: {
          calming_places?: string | null
          client_user_id?: string
          coping_steps?: string | null
          created_at?: string
          id?: string
          people_to_contact?: string | null
          professional_contacts?: string | null
          reasons_to_keep_going?: string | null
          safer_space?: string | null
          therapist_user_id?: string
          updated_at?: string
          warning_signs?: string | null
        }
        Relationships: []
      }
      therapist_credentials: {
        Row: {
          additional_certifications: string[] | null
          created_at: string
          degree: string | null
          document_urls: string[] | null
          graduation_year: number | null
          id: string
          institution: string | null
          insurance_provider: string | null
          license_expiry: string | null
          license_number: string
          license_state: string
          license_type: string
          rejection_reason: string | null
          reverification_requested_at: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          submitted_at: string | null
          therapist_user_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          additional_certifications?: string[] | null
          created_at?: string
          degree?: string | null
          document_urls?: string[] | null
          graduation_year?: number | null
          id?: string
          institution?: string | null
          insurance_provider?: string | null
          license_expiry?: string | null
          license_number: string
          license_state: string
          license_type: string
          rejection_reason?: string | null
          reverification_requested_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_at?: string | null
          therapist_user_id: string
          updated_at?: string
        }
        Update: {
          additional_certifications?: string[] | null
          created_at?: string
          degree?: string | null
          document_urls?: string[] | null
          graduation_year?: number | null
          id?: string
          institution?: string | null
          insurance_provider?: string | null
          license_expiry?: string | null
          license_number?: string
          license_state?: string
          license_type?: string
          rejection_reason?: string | null
          reverification_requested_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_at?: string | null
          therapist_user_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "therapist_credentials_therapist_user_id_fkey"
            columns: ["therapist_user_id"]
            isOneToOne: true
            referencedRelation: "client_profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_credentials_therapist_user_id_fkey"
            columns: ["therapist_user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_credentials_therapist_user_id_fkey"
            columns: ["therapist_user_id"]
            isOneToOne: true
            referencedRelation: "therapist_profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      therapist_free_session_choices: {
        Row: {
          offers_free_sessions: boolean
          therapist_id: string
        }
        ComputedFields: never
        Insert: {
          offers_free_sessions?: boolean
          therapist_id: string
        }
        Update: {
          offers_free_sessions?: boolean
          therapist_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "therapist_free_session_choices_therapist_id_fkey"
            columns: ["therapist_id"]
            isOneToOne: true
            referencedRelation: "client_profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_free_session_choices_therapist_id_fkey"
            columns: ["therapist_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_free_session_choices_therapist_id_fkey"
            columns: ["therapist_id"]
            isOneToOne: true
            referencedRelation: "therapist_profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      therapist_invite_tokens: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          therapist_user_id: string
          token: string
          used_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string
          id?: string
          therapist_user_id: string
          token?: string
          used_by?: string | null
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          therapist_user_id?: string
          token?: string
          used_by?: string | null
        }
        Relationships: []
      }
      therapist_oauth_connections: {
        Row: {
          access_token: string
          account_email: string | null
          created_at: string
          expires_at: string | null
          id: string
          provider: string
          refresh_token: string | null
          scope: string | null
          therapist_user_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_token: string
          account_email?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          provider: string
          refresh_token?: string | null
          scope?: string | null
          therapist_user_id: string
          updated_at?: string
        }
        Update: {
          access_token?: string
          account_email?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          provider?: string
          refresh_token?: string | null
          scope?: string | null
          therapist_user_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      therapist_payment_accounts: {
        Row: {
          charges_enabled: boolean
          created_at: string
          details_submitted: boolean
          stripe_account_id: string
          therapist_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          charges_enabled?: boolean
          created_at?: string
          details_submitted?: boolean
          stripe_account_id: string
          therapist_id: string
          updated_at?: string
        }
        Update: {
          charges_enabled?: boolean
          created_at?: string
          details_submitted?: boolean
          stripe_account_id?: string
          therapist_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      therapist_pilot_grants: {
        Row: {
          created_at: string
          ends_at: string
          granted_by: string | null
          note: string | null
          therapist_id: string
          tier: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ends_at: string
          granted_by?: string | null
          note?: string | null
          therapist_id: string
          tier?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          ends_at?: string
          granted_by?: string | null
          note?: string | null
          therapist_id?: string
          tier?: string
          updated_at?: string
        }
        Relationships: []
      }
      therapist_plan_goals: {
        Row: {
          achieved_at: string | null
          client_user_id: string
          created_at: string
          id: string
          progress_note: string | null
          status: string
          target_date: string | null
          therapist_user_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          achieved_at?: string | null
          client_user_id: string
          created_at?: string
          id?: string
          progress_note?: string | null
          status?: string
          target_date?: string | null
          therapist_user_id: string
          title: string
          updated_at?: string
        }
        Update: {
          achieved_at?: string | null
          client_user_id?: string
          created_at?: string
          id?: string
          progress_note?: string | null
          status?: string
          target_date?: string | null
          therapist_user_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "therapist_plan_goals_client_user_id_fkey"
            columns: ["client_user_id"]
            isOneToOne: false
            referencedRelation: "client_profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_plan_goals_client_user_id_fkey"
            columns: ["client_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_plan_goals_client_user_id_fkey"
            columns: ["client_user_id"]
            isOneToOne: false
            referencedRelation: "therapist_profiles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_plan_goals_therapist_user_id_fkey"
            columns: ["therapist_user_id"]
            isOneToOne: false
            referencedRelation: "client_profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_plan_goals_therapist_user_id_fkey"
            columns: ["therapist_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_plan_goals_therapist_user_id_fkey"
            columns: ["therapist_user_id"]
            isOneToOne: false
            referencedRelation: "therapist_profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      therapist_quick_notes: {
        Row: {
          client_id: string
          created_at: string
          id: string
          note_content: string
          note_type: string
          session_date: string
          therapist_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_id: string
          created_at?: string
          id?: string
          note_content: string
          note_type?: string
          session_date?: string
          therapist_id: string
          updated_at?: string
        }
        Update: {
          client_id?: string
          created_at?: string
          id?: string
          note_content?: string
          note_type?: string
          session_date?: string
          therapist_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      therapist_referrals: {
        Row: {
          created_at: string
          id: string
          invite_code: string
          invitee_email: string | null
          invitee_user_id: string | null
          redeemed_at: string | null
          referrer_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          invite_code: string
          invitee_email?: string | null
          invitee_user_id?: string | null
          redeemed_at?: string | null
          referrer_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          invite_code?: string
          invitee_email?: string | null
          invitee_user_id?: string | null
          redeemed_at?: string | null
          referrer_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      therapist_reviews: {
        Row: {
          created_at: string | null
          id: string
          rating: number
          review_text: string | null
          reviewer_user_id: string
          therapist_user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          rating: number
          review_text?: string | null
          reviewer_user_id: string
          therapist_user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          rating?: number
          review_text?: string | null
          reviewer_user_id?: string
          therapist_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "therapist_reviews_reviewer_user_id_fkey"
            columns: ["reviewer_user_id"]
            isOneToOne: false
            referencedRelation: "client_profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_reviews_reviewer_user_id_fkey"
            columns: ["reviewer_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_reviews_reviewer_user_id_fkey"
            columns: ["reviewer_user_id"]
            isOneToOne: false
            referencedRelation: "therapist_profiles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_reviews_therapist_user_id_fkey"
            columns: ["therapist_user_id"]
            isOneToOne: false
            referencedRelation: "client_profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_reviews_therapist_user_id_fkey"
            columns: ["therapist_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_reviews_therapist_user_id_fkey"
            columns: ["therapist_user_id"]
            isOneToOne: false
            referencedRelation: "therapist_profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      therapist_safety_record_additions: {
        Row: {
          body: string
          created_at: string
          id: string
          record_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id: string
          record_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          record_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "therapist_safety_record_additions_record_id_fkey"
            columns: ["record_id"]
            isOneToOne: false
            referencedRelation: "therapist_safety_records"
            referencedColumns: ["id"]
          },
        ]
      }
      therapist_safety_records: {
        Row: {
          client_label: string
          content: NonNullable<Json>
          created_at: string
          id: string
          kind: string
          review_on: string | null
          review_reminded_at: string | null
          saved_at: string | null
          therapist_client_id: string | null
          therapist_user_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_label?: string
          content?: NonNullable<Json>
          created_at?: string
          id: string
          kind: string
          review_on?: string | null
          review_reminded_at?: string | null
          saved_at?: string | null
          therapist_client_id?: string | null
          therapist_user_id: string
          updated_at?: string
        }
        Update: {
          client_label?: string
          content?: NonNullable<Json>
          created_at?: string
          id?: string
          kind?: string
          review_on?: string | null
          review_reminded_at?: string | null
          saved_at?: string | null
          therapist_client_id?: string | null
          therapist_user_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "therapist_safety_records_therapist_client_id_fkey"
            columns: ["therapist_client_id"]
            isOneToOne: false
            referencedRelation: "therapist_clients"
            referencedColumns: ["id"]
          },
        ]
      }
      therapist_session_fees: {
        Row: {
          amount: number
          created_at: string
          currency: string
          therapist_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          therapist_id: string
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          therapist_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "therapist_session_fees_therapist_id_fkey"
            columns: ["therapist_id"]
            isOneToOne: true
            referencedRelation: "client_profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_session_fees_therapist_id_fkey"
            columns: ["therapist_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_session_fees_therapist_id_fkey"
            columns: ["therapist_id"]
            isOneToOne: true
            referencedRelation: "therapist_profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      therapist_session_notes: {
        Row: {
          action_items: string[] | null
          client_id: string
          content: string | null
          created_at: string | null
          id: string
          key_themes: string[] | null
          next_session_focus: string | null
          note_content: string | null
          note_type: string | null
          session_date: string
          session_type: string
          therapist_id: string
        }
        ComputedFields: never
        Insert: {
          action_items?: string[] | null
          client_id: string
          content?: string | null
          created_at?: string | null
          id?: string
          key_themes?: string[] | null
          next_session_focus?: string | null
          note_content?: string | null
          note_type?: string | null
          session_date?: string
          session_type?: string
          therapist_id: string
        }
        Update: {
          action_items?: string[] | null
          client_id?: string
          content?: string | null
          created_at?: string | null
          id?: string
          key_themes?: string[] | null
          next_session_focus?: string | null
          note_content?: string | null
          note_type?: string | null
          session_date?: string
          session_type?: string
          therapist_id?: string
        }
        Relationships: []
      }
      therapist_shared_seen: {
        Row: {
          client_id: string
          seen_at: string
          therapist_id: string
        }
        ComputedFields: never
        Insert: {
          client_id: string
          seen_at?: string
          therapist_id: string
        }
        Update: {
          client_id?: string
          seen_at?: string
          therapist_id?: string
        }
        Relationships: []
      }
      therapist_subscriptions: {
        Row: {
          client_limit: number
          created_at: string | null
          current_period_end: string | null
          id: string
          lapsed_at: string | null
          status: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          therapist_id: string
          tier: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          client_limit?: number
          created_at?: string | null
          current_period_end?: string | null
          id?: string
          lapsed_at?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          therapist_id: string
          tier?: string
          updated_at?: string | null
        }
        Update: {
          client_limit?: number
          created_at?: string | null
          current_period_end?: string | null
          id?: string
          lapsed_at?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          therapist_id?: string
          tier?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      therapist_treatment_plans: {
        Row: {
          approach: string
          between_sessions: string
          client_user_id: string
          created_at: string
          goals: string
          id: string
          presenting_concerns: string
          review_date: string | null
          shared_with_client: boolean
          therapist_user_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approach?: string
          between_sessions?: string
          client_user_id: string
          created_at?: string
          goals?: string
          id?: string
          presenting_concerns?: string
          review_date?: string | null
          shared_with_client?: boolean
          therapist_user_id: string
          updated_at?: string
        }
        Update: {
          approach?: string
          between_sessions?: string
          client_user_id?: string
          created_at?: string
          goals?: string
          id?: string
          presenting_concerns?: string
          review_date?: string | null
          shared_with_client?: boolean
          therapist_user_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      therapist_waitlist: {
        Row: {
          client_user_id: string
          created_at: string
          id: string
          notified_at: string | null
          status: string
          therapist_user_id: string
        }
        ComputedFields: never
        Insert: {
          client_user_id: string
          created_at?: string
          id?: string
          notified_at?: string | null
          status?: string
          therapist_user_id: string
        }
        Update: {
          client_user_id?: string
          created_at?: string
          id?: string
          notified_at?: string | null
          status?: string
          therapist_user_id?: string
        }
        Relationships: []
      }
      thought_challenges: {
        Row: {
          automatic_thought: string
          balanced_thought: string | null
          created_at: string | null
          emotion: string
          emotion_intensity: number | null
          evidence_against: string | null
          evidence_for: string | null
          id: string
          new_emotion_intensity: number | null
          situation: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          automatic_thought: string
          balanced_thought?: string | null
          created_at?: string | null
          emotion: string
          emotion_intensity?: number | null
          evidence_against?: string | null
          evidence_for?: string | null
          id?: string
          new_emotion_intensity?: number | null
          situation: string
          user_id: string
        }
        Update: {
          automatic_thought?: string
          balanced_thought?: string | null
          created_at?: string | null
          emotion?: string
          emotion_intensity?: number | null
          evidence_against?: string | null
          evidence_for?: string | null
          id?: string
          new_emotion_intensity?: number | null
          situation?: string
          user_id?: string
        }
        Relationships: []
      }
      time_saved_events: {
        Row: {
          created_at: string
          id: string
          reference_id: string | null
          seconds_saved: number
          source: string
          therapist_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          reference_id?: string | null
          seconds_saved?: number
          source: string
          therapist_id: string
        }
        Update: {
          created_at?: string
          id?: string
          reference_id?: string | null
          seconds_saved?: number
          source?: string
          therapist_id?: string
        }
        Relationships: []
      }
      track_tools: {
        Row: {
          created_at: string | null
          description: string | null
          icon: string | null
          id: string
          is_active: boolean
          name: string
          order_index: number
          tool_type: string
          track_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean
          name: string
          order_index?: number
          tool_type: string
          track_id: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean
          name?: string
          order_index?: number
          tool_type?: string
          track_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "track_tools_track_id_fkey"
            columns: ["track_id"]
            isOneToOne: false
            referencedRelation: "tracks"
            referencedColumns: ["id"]
          },
        ]
      }
      tracks: {
        Row: {
          category_tags: string[]
          created_at: string | null
          description: string | null
          icon: string | null
          id: string
          name: string
          track_outcome_statement: string | null
        }
        ComputedFields: never
        Insert: {
          category_tags?: string[]
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          name: string
          track_outcome_statement?: string | null
        }
        Update: {
          category_tags?: string[]
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          name?: string
          track_outcome_statement?: string | null
        }
        Relationships: []
      }
      user_achievements: {
        Row: {
          achievement_id: string
          id: string
          unlocked_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          achievement_id: string
          id?: string
          unlocked_at?: string | null
          user_id: string
        }
        Update: {
          achievement_id?: string
          id?: string
          unlocked_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_achievements_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          },
        ]
      }
      user_challenge_progress: {
        Row: {
          challenge_id: string
          completed: boolean
          created_at: string
          current_count: number
          id: string
          user_id: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          challenge_id: string
          completed?: boolean
          created_at?: string
          current_count?: number
          id?: string
          user_id: string
          week_start: string
        }
        Update: {
          challenge_id?: string
          completed?: boolean
          created_at?: string
          current_count?: number
          id?: string
          user_id?: string
          week_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_challenge_progress_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "weekly_challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      user_daily_plan_days: {
        Row: {
          day_number: number
          done_steps: string[]
          evening_note: string | null
          first_done_on: string | null
          outcome: string | null
          plan_id: string
          step: Json | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          day_number: number
          done_steps?: string[]
          evening_note?: string | null
          first_done_on?: string | null
          outcome?: string | null
          plan_id: string
          step?: Json | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          day_number?: number
          done_steps?: string[]
          evening_note?: string | null
          first_done_on?: string | null
          outcome?: string | null
          plan_id?: string
          step?: Json | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_daily_plan_days_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "user_daily_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      user_daily_plans: {
        Row: {
          answers: NonNullable<Json>
          area: string
          id: string
          outline: Json | null
          started_at: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          area: string
          id?: string
          outline?: Json | null
          started_at?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          answers?: NonNullable<Json>
          area?: string
          id?: string
          outline?: Json | null
          started_at?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_feature_grants: {
        Row: {
          created_at: string | null
          expires_at: string | null
          grant_type: string
          granted_by: string
          id: string
          note: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          expires_at?: string | null
          grant_type?: string
          granted_by: string
          id?: string
          note?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          expires_at?: string | null
          grant_type?: string
          granted_by?: string
          id?: string
          note?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_feedback: {
        Row: {
          created_at: string | null
          feedback_type: string
          id: string
          message: string
          page_url: string | null
          source_id: string | null
          source_table: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          feedback_type?: string
          id?: string
          message: string
          page_url?: string | null
          source_id?: string | null
          source_table?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          feedback_type?: string
          id?: string
          message?: string
          page_url?: string | null
          source_id?: string | null
          source_table?: string | null
          user_id?: string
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
        ComputedFields: never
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
      user_intelligence_profile: {
        Row: {
          anxiety_triggers: NonNullable<Json>
          avg_energy_30d: number | null
          avg_mood_30d: number | null
          avg_sleep_30d: number | null
          avg_stress_30d: number | null
          carrying_snapshot: Json | null
          checkin_count_30d: number | null
          checkin_streak_days: number | null
          created_at: string
          custom_focus_snapshot: Json | null
          dismissed_insight_ids: NonNullable<Json>
          dominant_tags_30d: Json | null
          drains_when: NonNullable<Json>
          energy_pattern: string | null
          focus_completion_rate_14d: number | null
          frequent_people: NonNullable<Json>
          last_checkin_at: string | null
          last_rebuilt_at: string | null
          mood_delta_7v14: number | null
          mood_trend_14d: string | null
          predictive_flags: NonNullable<Json>
          preferred_coping: NonNullable<Json>
          recent_insights: NonNullable<Json>
          recent_wins: NonNullable<Json>
          signal_count: number
          sleep_delta_3v7: number | null
          sleep_trend_14d: string | null
          stress_delta_7v14: number | null
          stress_trend_14d: string | null
          struggle_windows: NonNullable<Json>
          thrives_when: NonNullable<Json>
          top_worries: NonNullable<Json>
          unused_strategies: Json | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          anxiety_triggers?: NonNullable<Json>
          avg_energy_30d?: number | null
          avg_mood_30d?: number | null
          avg_sleep_30d?: number | null
          avg_stress_30d?: number | null
          carrying_snapshot?: Json | null
          checkin_count_30d?: number | null
          checkin_streak_days?: number | null
          created_at?: string
          custom_focus_snapshot?: Json | null
          dismissed_insight_ids?: NonNullable<Json>
          dominant_tags_30d?: Json | null
          drains_when?: NonNullable<Json>
          energy_pattern?: string | null
          focus_completion_rate_14d?: number | null
          frequent_people?: NonNullable<Json>
          last_checkin_at?: string | null
          last_rebuilt_at?: string | null
          mood_delta_7v14?: number | null
          mood_trend_14d?: string | null
          predictive_flags?: NonNullable<Json>
          preferred_coping?: NonNullable<Json>
          recent_insights?: NonNullable<Json>
          recent_wins?: NonNullable<Json>
          signal_count?: number
          sleep_delta_3v7?: number | null
          sleep_trend_14d?: string | null
          stress_delta_7v14?: number | null
          stress_trend_14d?: string | null
          struggle_windows?: NonNullable<Json>
          thrives_when?: NonNullable<Json>
          top_worries?: NonNullable<Json>
          unused_strategies?: Json | null
          updated_at?: string
          user_id: string
        }
        Update: {
          anxiety_triggers?: NonNullable<Json>
          avg_energy_30d?: number | null
          avg_mood_30d?: number | null
          avg_sleep_30d?: number | null
          avg_stress_30d?: number | null
          carrying_snapshot?: Json | null
          checkin_count_30d?: number | null
          checkin_streak_days?: number | null
          created_at?: string
          custom_focus_snapshot?: Json | null
          dismissed_insight_ids?: NonNullable<Json>
          dominant_tags_30d?: Json | null
          drains_when?: NonNullable<Json>
          energy_pattern?: string | null
          focus_completion_rate_14d?: number | null
          frequent_people?: NonNullable<Json>
          last_checkin_at?: string | null
          last_rebuilt_at?: string | null
          mood_delta_7v14?: number | null
          mood_trend_14d?: string | null
          predictive_flags?: NonNullable<Json>
          preferred_coping?: NonNullable<Json>
          recent_insights?: NonNullable<Json>
          recent_wins?: NonNullable<Json>
          signal_count?: number
          sleep_delta_3v7?: number | null
          sleep_trend_14d?: string | null
          stress_delta_7v14?: number | null
          stress_trend_14d?: string | null
          struggle_windows?: NonNullable<Json>
          thrives_when?: NonNullable<Json>
          top_worries?: NonNullable<Json>
          unused_strategies?: Json | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_library_guide_state: {
        Row: {
          bookmarked: boolean
          created_at: string | null
          guide_id: string
          id: string
          last_viewed_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bookmarked?: boolean
          created_at?: string | null
          guide_id: string
          id?: string
          last_viewed_at?: string | null
          user_id: string
        }
        Update: {
          bookmarked?: boolean
          created_at?: string | null
          guide_id?: string
          id?: string
          last_viewed_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_memory_fact_history: {
        Row: {
          certainty: string | null
          detail: string | null
          fact_id: string
          id: string
          meta: NonNullable<Json>
          recorded_at: string
          source_id: string | null
          source_type: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          certainty?: string | null
          detail?: string | null
          fact_id: string
          id?: string
          meta?: NonNullable<Json>
          recorded_at?: string
          source_id?: string | null
          source_type?: string | null
          user_id: string
        }
        Update: {
          certainty?: string | null
          detail?: string | null
          fact_id?: string
          id?: string
          meta?: NonNullable<Json>
          recorded_at?: string
          source_id?: string | null
          source_type?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_memory_fact_history_fact_id_fkey"
            columns: ["fact_id"]
            isOneToOne: false
            referencedRelation: "user_memory_facts"
            referencedColumns: ["id"]
          },
        ]
      }
      user_memory_facts: {
        Row: {
          certainty: string
          confidence: number
          created_at: string
          detail: string | null
          expires_at: string | null
          first_seen_at: string
          id: string
          importance: number
          kind: string
          last_seen_at: string
          mention_count: number
          meta: NonNullable<Json>
          related_fact_id: string | null
          scope: string
          situation_id: string | null
          source_id: string | null
          source_type: string | null
          subject: string
          updated_at: string
          user_forgotten: boolean
          user_id: string
          user_pinned: boolean
        }
        ComputedFields: never
        Insert: {
          certainty?: string
          confidence?: number
          created_at?: string
          detail?: string | null
          expires_at?: string | null
          first_seen_at?: string
          id?: string
          importance?: number
          kind: string
          last_seen_at?: string
          mention_count?: number
          meta?: NonNullable<Json>
          related_fact_id?: string | null
          scope?: string
          situation_id?: string | null
          source_id?: string | null
          source_type?: string | null
          subject: string
          updated_at?: string
          user_forgotten?: boolean
          user_id: string
          user_pinned?: boolean
        }
        Update: {
          certainty?: string
          confidence?: number
          created_at?: string
          detail?: string | null
          expires_at?: string | null
          first_seen_at?: string
          id?: string
          importance?: number
          kind?: string
          last_seen_at?: string
          mention_count?: number
          meta?: NonNullable<Json>
          related_fact_id?: string | null
          scope?: string
          situation_id?: string | null
          source_id?: string | null
          source_type?: string | null
          subject?: string
          updated_at?: string
          user_forgotten?: boolean
          user_id?: string
          user_pinned?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "user_memory_facts_related_fact_id_fkey"
            columns: ["related_fact_id"]
            isOneToOne: false
            referencedRelation: "user_memory_facts"
            referencedColumns: ["id"]
          },
        ]
      }
      user_memory_items: {
        Row: {
          content: string
          created_at: string
          dismissed_at: string | null
          id: string
          mentioned_at: string
          remind_at: string | null
          source: string | null
          source_id: string | null
          surfaced_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          dismissed_at?: string | null
          id?: string
          mentioned_at?: string
          remind_at?: string | null
          source?: string | null
          source_id?: string | null
          surfaced_at?: string | null
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          dismissed_at?: string | null
          id?: string
          mentioned_at?: string
          remind_at?: string | null
          source?: string | null
          source_id?: string | null
          surfaced_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_memory_narratives: {
        Row: {
          generated_at: string
          narrative: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          generated_at?: string
          narrative: string
          user_id: string
        }
        Update: {
          generated_at?: string
          narrative?: string
          user_id?: string
        }
        Relationships: []
      }
      user_module_bookmarks: {
        Row: {
          created_at: string | null
          id: string
          module_id: string | null
          tool_type: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          module_id?: string | null
          tool_type?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          module_id?: string | null
          tool_type?: string | null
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
          ai_consent_updated_at: string | null
          ai_features_enabled: boolean
          ai_memory_enabled: boolean
          ai_personalization_enabled: boolean
          ai_therapist_sharing_enabled: boolean
          ai_toolkit_sharing_enabled: boolean
          checkin_reminder_enabled: boolean | null
          checkin_reminder_time: string | null
          created_at: string | null
          daily_quote_enabled: boolean | null
          default_capacity_level: string | null
          email_circle_reminders: boolean | null
          email_progress_milestones: boolean | null
          email_weekly_summary: boolean | null
          id: string
          language: string | null
          midday_reset_enabled: boolean | null
          morning_stabilization_enabled: boolean | null
          night_intercept_enabled: boolean | null
          push_daily_reminder: boolean
          push_enabled: boolean
          push_goal_reminders: boolean
          push_prompt_dismissed_at: string | null
          push_reminder_hour: number
          push_weekly_progress: boolean
          quiet_from: string | null
          quiet_until: string | null
          share_everything_with_therapist: boolean
          share_history_on_connect: boolean
          text_size: string
          theme: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_consent_updated_at?: string | null
          ai_features_enabled?: boolean
          ai_memory_enabled?: boolean
          ai_personalization_enabled?: boolean
          ai_therapist_sharing_enabled?: boolean
          ai_toolkit_sharing_enabled?: boolean
          checkin_reminder_enabled?: boolean | null
          checkin_reminder_time?: string | null
          created_at?: string | null
          daily_quote_enabled?: boolean | null
          default_capacity_level?: string | null
          email_circle_reminders?: boolean | null
          email_progress_milestones?: boolean | null
          email_weekly_summary?: boolean | null
          id?: string
          language?: string | null
          midday_reset_enabled?: boolean | null
          morning_stabilization_enabled?: boolean | null
          night_intercept_enabled?: boolean | null
          push_daily_reminder?: boolean
          push_enabled?: boolean
          push_goal_reminders?: boolean
          push_prompt_dismissed_at?: string | null
          push_reminder_hour?: number
          push_weekly_progress?: boolean
          quiet_from?: string | null
          quiet_until?: string | null
          share_everything_with_therapist?: boolean
          share_history_on_connect?: boolean
          text_size?: string
          theme?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          ai_consent_updated_at?: string | null
          ai_features_enabled?: boolean
          ai_memory_enabled?: boolean
          ai_personalization_enabled?: boolean
          ai_therapist_sharing_enabled?: boolean
          ai_toolkit_sharing_enabled?: boolean
          checkin_reminder_enabled?: boolean | null
          checkin_reminder_time?: string | null
          created_at?: string | null
          daily_quote_enabled?: boolean | null
          default_capacity_level?: string | null
          email_circle_reminders?: boolean | null
          email_progress_milestones?: boolean | null
          email_weekly_summary?: boolean | null
          id?: string
          language?: string | null
          midday_reset_enabled?: boolean | null
          morning_stabilization_enabled?: boolean | null
          night_intercept_enabled?: boolean | null
          push_daily_reminder?: boolean
          push_enabled?: boolean
          push_goal_reminders?: boolean
          push_prompt_dismissed_at?: string | null
          push_reminder_hour?: number
          push_weekly_progress?: boolean
          quiet_from?: string | null
          quiet_until?: string | null
          share_everything_with_therapist?: boolean
          share_history_on_connect?: boolean
          text_size?: string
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
        ComputedFields: never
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
      user_stripe_customers: {
        Row: {
          created_at: string
          stripe_customer_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          stripe_customer_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          stripe_customer_id?: string
          user_id?: string
        }
        Relationships: []
      }
      user_tool_entries: {
        Row: {
          completed_at: string | null
          created_at: string | null
          dismissed_at: string | null
          entry_data: NonNullable<Json>
          follow_up_at: string | null
          follow_up_sent_at: string | null
          id: string
          is_shared_with_therapist: boolean
          tool_type: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string | null
          dismissed_at?: string | null
          entry_data?: NonNullable<Json>
          follow_up_at?: string | null
          follow_up_sent_at?: string | null
          id?: string
          is_shared_with_therapist?: boolean
          tool_type: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string | null
          dismissed_at?: string | null
          entry_data?: NonNullable<Json>
          follow_up_at?: string | null
          follow_up_sent_at?: string | null
          id?: string
          is_shared_with_therapist?: boolean
          tool_type?: string
          updated_at?: string | null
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
          last_lesson_index: number
          last_module_id: string | null
          low_capacity_count: number | null
          negative_feedback_count: number | null
          pacing_mode: string | null
          skip_count: number | null
          track_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          last_active_at?: string | null
          last_lesson_index?: number
          last_module_id?: string | null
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
          last_lesson_index?: number
          last_module_id?: string | null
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
      video_session_rooms: {
        Row: {
          created_at: string
          ends_at: string
          host_room_url: string
          meeting_id: string
          provider: string
          room_url: string
          video_session_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ends_at: string
          host_room_url: string
          meeting_id: string
          provider: string
          room_url: string
          video_session_id: string
        }
        Update: {
          created_at?: string
          ends_at?: string
          host_room_url?: string
          meeting_id?: string
          provider?: string
          room_url?: string
          video_session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "video_session_rooms_video_session_id_fkey"
            columns: ["video_session_id"]
            isOneToOne: true
            referencedRelation: "therapist_client_video_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      week4_reflections: {
        Row: {
          answer: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          answer?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      weekly_challenges: {
        Row: {
          badge_name: string | null
          created_at: string
          description: string
          goal_count: number
          goal_type: string
          id: string
          title: string
          week_number: number
        }
        ComputedFields: never
        Insert: {
          badge_name?: string | null
          created_at?: string
          description: string
          goal_count?: number
          goal_type: string
          id?: string
          title: string
          week_number: number
        }
        Update: {
          badge_name?: string | null
          created_at?: string
          description?: string
          goal_count?: number
          goal_type?: string
          id?: string
          title?: string
          week_number?: number
        }
        Relationships: []
      }
      weekly_feedback: {
        Row: {
          created_at: string | null
          id: string
          response: Database["public"]["Enums"]["feedback_response"]
          user_id: string
        }
        ComputedFields: never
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
        ComputedFields: never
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
      weekly_outcome_checkins: {
        Row: {
          created_at: string
          id: string
          user_id: string
          week_of: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          user_id: string
          week_of: string
        }
        Update: {
          created_at?: string
          id?: string
          user_id?: string
          week_of?: string
        }
        Relationships: []
      }
      weekly_recaps: {
        Row: {
          client_id: string
          created_at: string
          delivered_email_at: string | null
          dismissed_at: string | null
          id: string
          payload: NonNullable<Json>
          therapist_summary: string | null
          updated_at: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          client_id: string
          created_at?: string
          delivered_email_at?: string | null
          dismissed_at?: string | null
          id?: string
          payload?: NonNullable<Json>
          therapist_summary?: string | null
          updated_at?: string
          week_start: string
        }
        Update: {
          client_id?: string
          created_at?: string
          delivered_email_at?: string | null
          dismissed_at?: string | null
          id?: string
          payload?: NonNullable<Json>
          therapist_summary?: string | null
          updated_at?: string
          week_start?: string
        }
        Relationships: []
      }
      wellbeing_dimensions: {
        Row: {
          confidence: number
          created_at: string
          dimension: Database["public"]["Enums"]["wellbeing_dimension"]
          direction: Database["public"]["Enums"]["wellbeing_direction"] | null
          evidence: NonNullable<Json>
          id: string
          last_updated_at: string
          signal_count: number
          status_score: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          confidence?: number
          created_at?: string
          dimension: Database["public"]["Enums"]["wellbeing_dimension"]
          direction?: Database["public"]["Enums"]["wellbeing_direction"] | null
          evidence?: NonNullable<Json>
          id?: string
          last_updated_at?: string
          signal_count?: number
          status_score?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          confidence?: number
          created_at?: string
          dimension?: Database["public"]["Enums"]["wellbeing_dimension"]
          direction?: Database["public"]["Enums"]["wellbeing_direction"] | null
          evidence?: NonNullable<Json>
          id?: string
          last_updated_at?: string
          signal_count?: number
          status_score?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      wellbeing_goals: {
        Row: {
          area_key: string
          baseline_captured_at: string | null
          baseline_value: number | null
          context: string | null
          created_at: string
          desired_outcome: string | null
          ended_at: string | null
          ends_on: string
          id: string
          review_note: string | null
          review_outcome: string | null
          started_on: string
          statement: string
          status: string
          timeframe_days: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          area_key: string
          baseline_captured_at?: string | null
          baseline_value?: number | null
          context?: string | null
          created_at?: string
          desired_outcome?: string | null
          ended_at?: string | null
          ends_on: string
          id?: string
          review_note?: string | null
          review_outcome?: string | null
          started_on?: string
          statement: string
          status?: string
          timeframe_days?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          area_key?: string
          baseline_captured_at?: string | null
          baseline_value?: number | null
          context?: string | null
          created_at?: string
          desired_outcome?: string | null
          ended_at?: string | null
          ends_on?: string
          id?: string
          review_note?: string | null
          review_outcome?: string | null
          started_on?: string
          statement?: string
          status?: string
          timeframe_days?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      wellbeing_milestones: {
        Row: {
          body: string | null
          created_at: string
          dimension: Database["public"]["Enums"]["wellbeing_dimension"] | null
          id: string
          kind: string
          metadata: NonNullable<Json>
          occurred_at: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          dimension?: Database["public"]["Enums"]["wellbeing_dimension"] | null
          id?: string
          kind: string
          metadata?: NonNullable<Json>
          occurred_at?: string
          title: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          dimension?: Database["public"]["Enums"]["wellbeing_dimension"] | null
          id?: string
          kind?: string
          metadata?: NonNullable<Json>
          occurred_at?: string
          title?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      circles_public: {
        Row: {
          agenda_template_id: string | null
          circle_label: string | null
          created_at: string | null
          day_of_week: number | null
          description: string | null
          id: string | null
          max_size: number | null
          moderator_user_id: string | null
          schedule_text: string | null
          start_time: string | null
          timezone: string | null
          title: string | null
          topic: string | null
        }
        ComputedFields: never
        Insert: {
          agenda_template_id?: string | null
          circle_label?: string | null
          created_at?: string | null
          day_of_week?: number | null
          description?: string | null
          id?: string | null
          max_size?: number | null
          moderator_user_id?: string | null
          schedule_text?: string | null
          start_time?: string | null
          timezone?: string | null
          title?: string | null
          topic?: string | null
        }
        Update: {
          agenda_template_id?: string | null
          circle_label?: string | null
          created_at?: string | null
          day_of_week?: number | null
          description?: string | null
          id?: string | null
          max_size?: number | null
          moderator_user_id?: string | null
          schedule_text?: string | null
          start_time?: string | null
          timezone?: string | null
          title?: string | null
          topic?: string | null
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
      client_profiles_safe: {
        Row: {
          baseline_assessment_completed: boolean | null
          coping_patterns: string[] | null
          country: string | null
          created_at: string | null
          energy_level: string | null
          id: string | null
          intensity_level: string | null
          nickname: string | null
          onboarding_completed: boolean | null
          support_goals: string[] | null
          timezone: string | null
        }
        ComputedFields: never
        Insert: {
          baseline_assessment_completed?: boolean | null
          coping_patterns?: string[] | null
          country?: string | null
          created_at?: string | null
          energy_level?: string | null
          id?: string | null
          intensity_level?: string | null
          nickname?: string | null
          onboarding_completed?: boolean | null
          support_goals?: string[] | null
          timezone?: string | null
        }
        Update: {
          baseline_assessment_completed?: boolean | null
          coping_patterns?: string[] | null
          country?: string | null
          created_at?: string | null
          energy_level?: string | null
          id?: string | null
          intensity_level?: string | null
          nickname?: string | null
          onboarding_completed?: boolean | null
          support_goals?: string[] | null
          timezone?: string | null
        }
        Relationships: []
      }
      product_helpfulness: {
        Row: {
          answer: string | null
          created_at: string | null
          feature: string | null
          feedback_type: string | null
          id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          answer?: never
          created_at?: string | null
          feature?: never
          feedback_type?: string | null
          id?: string | null
          user_id?: string | null
        }
        Update: {
          answer?: never
          created_at?: string | null
          feature?: never
          feedback_type?: string | null
          id?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      therapist_applications_safe: {
        Row: {
          bio: string | null
          degree: string | null
          full_name_masked: string | null
          graduation_year: number | null
          hourly_rate: number | null
          id: string | null
          institution: string | null
          license_expiry: string | null
          license_number_masked: string | null
          license_state: string | null
          license_type: string | null
          phone_masked: string | null
          professional_title: string | null
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          specialties: string[] | null
          status: string | null
          submitted_at: string | null
          user_id: string | null
          website: string | null
          years_experience: number | null
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          degree?: string | null
          full_name_masked?: never
          graduation_year?: number | null
          hourly_rate?: number | null
          id?: string | null
          institution?: string | null
          license_expiry?: string | null
          license_number_masked?: never
          license_state?: string | null
          license_type?: string | null
          phone_masked?: never
          professional_title?: string | null
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          specialties?: string[] | null
          status?: string | null
          submitted_at?: string | null
          user_id?: string | null
          website?: string | null
          years_experience?: number | null
        }
        Update: {
          bio?: string | null
          degree?: string | null
          full_name_masked?: never
          graduation_year?: number | null
          hourly_rate?: number | null
          id?: string | null
          institution?: string | null
          license_expiry?: string | null
          license_number_masked?: never
          license_state?: string | null
          license_type?: string | null
          phone_masked?: never
          professional_title?: string | null
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          specialties?: string[] | null
          status?: string | null
          submitted_at?: string | null
          user_id?: string | null
          website?: string | null
          years_experience?: number | null
        }
        Relationships: []
      }
      therapist_credentials_public: {
        Row: {
          additional_certifications: string[] | null
          degree: string | null
          institution: string | null
          license_state: string | null
          license_type: string | null
          status: string | null
          therapist_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          additional_certifications?: string[] | null
          degree?: string | null
          institution?: string | null
          license_state?: string | null
          license_type?: string | null
          status?: string | null
          therapist_user_id?: string | null
        }
        Update: {
          additional_certifications?: string[] | null
          degree?: string | null
          institution?: string | null
          license_state?: string | null
          license_type?: string | null
          status?: string | null
          therapist_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "therapist_credentials_therapist_user_id_fkey"
            columns: ["therapist_user_id"]
            isOneToOne: true
            referencedRelation: "client_profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_credentials_therapist_user_id_fkey"
            columns: ["therapist_user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_credentials_therapist_user_id_fkey"
            columns: ["therapist_user_id"]
            isOneToOne: true
            referencedRelation: "therapist_profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      therapist_profiles_public: {
        Row: {
          free_consultation: boolean | null
          id: string | null
          lgbtq_affirming: boolean | null
          nickname: string | null
          public_session_format: string | null
          therapist_available: boolean | null
          therapist_avatar_url: string | null
          therapist_bio: string | null
          therapist_currency: string | null
          therapist_fees_note: string | null
          therapist_hourly_rate: number | null
          therapist_how_i_work: string | null
          therapist_modalities: string[] | null
          therapist_specialties: string[] | null
          therapist_verified: boolean | null
        }
        ComputedFields: never
        Insert: {
          free_consultation?: never
          id?: string | null
          lgbtq_affirming?: never
          nickname?: string | null
          public_session_format?: string | null
          therapist_available?: boolean | null
          therapist_avatar_url?: string | null
          therapist_bio?: string | null
          therapist_currency?: string | null
          therapist_fees_note?: string | null
          therapist_hourly_rate?: number | null
          therapist_how_i_work?: string | null
          therapist_modalities?: string[] | null
          therapist_specialties?: string[] | null
          therapist_verified?: boolean | null
        }
        Update: {
          free_consultation?: never
          id?: string | null
          lgbtq_affirming?: never
          nickname?: string | null
          public_session_format?: string | null
          therapist_available?: boolean | null
          therapist_avatar_url?: string | null
          therapist_bio?: string | null
          therapist_currency?: string | null
          therapist_fees_note?: string | null
          therapist_hourly_rate?: number | null
          therapist_how_i_work?: string | null
          therapist_modalities?: string[] | null
          therapist_specialties?: string[] | null
          therapist_verified?: boolean | null
        }
        Relationships: []
      }
      therapist_shared_check_ins: {
        Row: {
          created_at: string | null
          entry_type: string | null
          feeling_tags: string[] | null
          free_text: string | null
          helped_response: string | null
          id: string | null
          mode: string | null
          moment_type: string | null
          mood_word_custom: string | null
          mood_words: string[] | null
          one_sentence: string | null
          opening_answer: string | null
          opening_question: string | null
          prompt_response: string | null
          reflection: string | null
          reflection_text: string | null
          title: string | null
          trigger_tags: string[] | null
          trigger_text: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          entry_type?: string | null
          feeling_tags?: string[] | null
          free_text?: string | null
          helped_response?: string | null
          id?: string | null
          mode?: string | null
          moment_type?: string | null
          mood_word_custom?: string | null
          mood_words?: string[] | null
          one_sentence?: string | null
          opening_answer?: string | null
          opening_question?: string | null
          prompt_response?: string | null
          reflection?: string | null
          reflection_text?: string | null
          title?: string | null
          trigger_tags?: string[] | null
          trigger_text?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          entry_type?: string | null
          feeling_tags?: string[] | null
          free_text?: string | null
          helped_response?: string | null
          id?: string | null
          mode?: string | null
          moment_type?: string | null
          mood_word_custom?: string | null
          mood_words?: string[] | null
          one_sentence?: string | null
          opening_answer?: string | null
          opening_question?: string | null
          prompt_response?: string | null
          reflection?: string | null
          reflection_text?: string | null
          title?: string | null
          trigger_tags?: string[] | null
          trigger_text?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      _advance_circle_waitlist: {
        Args: { p_circle_id: string }
        Returns: undefined
      }
      _client_connection_blocked: {
        Args: { _client: string; _therapist: string }
        Returns: boolean
      }
      _connect_client_invite: {
        Args: { _inv_id: string; _uid: string }
        Returns: string
      }
      _create_notification: {
        Args: {
          _body: string
          _data: Json
          _kind: string
          _route: string
          _title: string
          _user_id: string
        }
        Returns: undefined
      }
      _note_client_invite_waiting: {
        Args: { _client: string; _therapist: string }
        Returns: undefined
      }
      _note_client_limit_attempt: {
        Args: { _therapist: string }
        Returns: undefined
      }
      accept_client_invitation: { Args: { _token: string }; Returns: Json }
      accept_client_therapist_invite: {
        Args: { _token: string }
        Returns: Json
      }
      accept_invite_token: { Args: { p_token: string }; Returns: string }
      accept_session_slot_proposal: {
        Args: { p_proposal_id: string; p_slot_index: number }
        Returns: string
      }
      account_exists_for_email: { Args: { _email: string }; Returns: boolean }
      account_in_good_standing: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      add_example_client: {
        Args: { p_email?: string; p_name: string }
        Returns: Json
      }
      add_to_safety_record: {
        Args: { p_body: string; p_id: string; p_record_id: string }
        Returns: undefined
      }
      admin_approve_therapist_application: {
        Args: { _application_id: string }
        Returns: undefined
      }
      admin_ask_applicant: {
        Args: { _application_id: string; _items: string[] }
        Returns: undefined
      }
      admin_demote_therapist: {
        Args: {
          _new_role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: undefined
      }
      admin_engagement_summary: { Args: { p_days?: number }; Returns: Json }
      admin_founder_week: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_get_therapist_caseload_summary: {
        Args: { p_therapist_id: string }
        Returns: {
          active_client_count: number
          open_risk_flag_count: number
          quiet_14d_count: number
          quiet_7d_count: number
        }[]
      }
      admin_helpfulness_ranking: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_intake_pipeline_stats: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_list_pilot_therapists: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          name: string
          pilot_ends_at: string
          pilot_note: string
          pilot_tier: string
          therapist_id: string
          tier: string
        }[]
      }
      admin_product_evidence: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_set_pilot_access: {
        Args: {
          p_ends_at: string
          p_note?: string
          p_therapist_id: string
          p_tier?: string
        }
        Returns: undefined
      }
      admin_set_user_moderation: {
        Args: {
          p_action: string
          p_duration_hours?: number
          p_reason?: string
          p_user_id: string
        }
        Returns: undefined
      }
      admin_set_user_role: {
        Args: {
          p_role: Database["public"]["Enums"]["app_role"]
          p_user_id: string
        }
        Returns: undefined
      }
      admin_view_user_checkins: {
        Args: { _reason: string; _user_id: string }
        Returns: {
          additional_notes: Json | null
          audio_path: string | null
          audio_transcript: string | null
          body_location: string[] | null
          body_zones: string[] | null
          carrying_tag: string | null
          carrying_tag_source: string | null
          created_at: string | null
          dimensions_version: number
          energy_level_int: number | null
          entry_type: string
          feeling_tags: string[] | null
          free_text: string | null
          helped_response: string | null
          id: string
          is_demo: boolean
          is_shared_with_therapist: boolean
          keep_audio_forever: boolean
          migration_batch: string | null
          mode: string
          moment_type: string | null
          mood_int: number | null
          mood_word_custom: string | null
          mood_words: string[] | null
          needs_help_now: string[] | null
          next_steps: Json | null
          one_sentence: string | null
          opening_answer: string | null
          opening_question: string | null
          prompt_id: string | null
          prompt_response: string | null
          reflection: string | null
          reflection_text: string | null
          session_summary_include: boolean
          sleep_quality_int: number | null
          stress_int: number | null
          time_band: string | null
          title: string | null
          trigger_tags: string[] | null
          trigger_text: string | null
          user_id: string
          voice_used: boolean | null
          wellbeing_inputs: Json | null
          wellbeing_score: number | null
        }[]
        SetofOptions: {
          from: "*"
          to: "check_ins"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      admin_weekly_active: { Args: Record<PropertyKey, never>; Returns: Json }
      advance_circle_waitlist: {
        Args: { p_circle_id: string }
        Returns: undefined
      }
      app_helpfulness_payload: {
        Args: { item: Json; source_name: string }
        Returns: Json
      }
      apply_profile_changes: {
        Args: {
          _decision: string
          _rejection_reason?: string
          _user_id: string
        }
        Returns: undefined
      }
      attach_pending_invite_after_signup: {
        Args: { _token: string }
        Returns: Json
      }
      calculate_self_reported_wellbeing: { Args: { p: Json }; Returns: number }
      can_view_profile_email: {
        Args: { _profile_id: string; _viewer_id: string }
        Returns: boolean
      }
      can_view_therapist_photo: { Args: { _owner: string }; Returns: boolean }
      check_org_seat_availability: {
        Args: { p_organization_id: string }
        Returns: {
          has_seats: boolean
          license_id: string
          seat_count: number
          used_seats: number
        }[]
      }
      choose_sharing: {
        Args: {
          p_check_ins: boolean
          p_include_saved: boolean
          p_moments: boolean
          p_practices: boolean
        }
        Returns: Json
      }
      cleanup_user_data: {
        Args: { target_user_id: string }
        Returns: undefined
      }
      client_can_message: {
        Args: { p_therapist_client_id: string }
        Returns: boolean
      }
      client_messaging_status: {
        Args: { p_therapist_client_id: string }
        Returns: Json
      }
      client_shares_activity: {
        Args: { p_at: string; p_kind: string; p_owner: string }
        Returns: boolean
      }
      client_sharing_choice_pending: {
        Args: { p_client_id: string }
        Returns: boolean
      }
      compute_therapist_profile_completeness: {
        Args: {
          p_profile: Omit<
            Database["public"]["Tables"]["profiles"]["Row"],
            Database["public"]["Tables"]["profiles"]["ComputedFields"]
          >
        }
        Returns: number
      }
      confirm_paid_session_booking: {
        Args: { p_charge_id: string }
        Returns: string
      }
      convert_external_to_internal: {
        Args: { p_external_client_id: string; p_user_id: string }
        Returns: undefined
      }
      count_new_shared_entries_for_therapist: {
        Args: { p_client_id: string }
        Returns: number
      }
      create_signed_therapist_invite: {
        Args: {
          p_email: string
          p_name: string
          p_note: string
          p_signature: string
          p_version: string
        }
        Returns: Json
      }
      crisis_words: { Args: { p_sentence: string }; Returns: string }
      current_user_moderation_state: {
        Args: Record<PropertyKey, never>
        Returns: {
          is_banned: boolean
          moderation_reason: string
          suspended_until: string
        }[]
      }
      decline_client_invitation: { Args: { _token: string }; Returns: Json }
      delete_safety_draft: { Args: { p_id: string }; Returns: undefined }
      dismiss_demo_client: {
        Args: { p_therapist_id: string }
        Returns: undefined
      }
      enforce_therapist_billing_lock: {
        Args: { p_therapist_id: string }
        Returns: undefined
      }
      ensure_own_profile: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      flag_checkin_risk: {
        Args: { p_check_in_id: string; p_reason?: string; p_terms?: string[] }
        Returns: string
      }
      flag_client_message_risk: {
        Args: { p_message_id: string; p_terms: string[] }
        Returns: undefined
      }
      founder_activity_feed: { Args: { _limit?: number }; Returns: Json }
      founder_dashboard_data: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      founder_live_users: {
        Args: { _limit?: number; _search?: string }
        Returns: Json
      }
      founder_platform_analytics: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      founder_recent_signups: {
        Args: { _days?: number; _limit?: number }
        Returns: Json
      }
      founder_signup_journeys: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      free_intro_available: {
        Args: { p_therapist_client_id: string }
        Returns: boolean
      }
      generate_video_room_name: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_active_feature_flags: {
        Args: Record<PropertyKey, never>
        Returns: {
          enabled: boolean
          key: string
          rollout_percentage: number
        }[]
      }
      get_ai_consent: {
        Args: { _user_id: string }
        Returns: {
          ai_features_enabled: boolean
          ai_memory_enabled: boolean
          ai_personalization_enabled: boolean
          ai_therapist_sharing_enabled: boolean
        }[]
      }
      get_calendar_feed_token: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_circle_meeting_link: { Args: { _circle_id: string }; Returns: string }
      get_circle_member_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          active_count: number
          circle_id: string
          waitlist_count: number
        }[]
      }
      get_client_action_completions_for_therapist: {
        Args: { p_client_id: string; p_limit?: number }
        Returns: {
          action_title: string
          completed_at: string
          focus_area: string
          found_helpful: boolean
          id: string
        }[]
      }
      get_client_assessments_for_therapist: {
        Args: { p_client_id: string; p_therapist_id: string }
        Returns: {
          assessment_type: string
          created_at: string
          id: string
          severity: string
          total_score: number
        }[]
      }
      get_client_checkins_for_therapist: {
        Args: { p_client_id: string; p_limit?: number; p_therapist_id: string }
        Returns: {
          created_at: string
          energy_level_int: number
          feeling_tags: string[]
          id: string
          mood_int: number
          reflection_text: string
          sleep_quality_int: number
          stress_int: number
        }[]
      }
      get_client_checkins_for_therapist_batch: {
        Args: {
          p_client_ids: string[]
          p_limit?: number
          p_therapist_id: string
        }
        Returns: {
          client_id: string
          created_at: string
          energy_level_int: number
          feeling_tags: string[]
          id: string
          mood_int: number
          reflection_text: string
          sleep_quality_int: number
          stress_int: number
        }[]
      }
      get_client_checkins_since_last_session: {
        Args: { p_client_id: string; p_therapist_id: string }
        Returns: {
          created_at: string
          energy_level_int: number
          feeling_tags: string[]
          has_prior_session: boolean
          id: string
          mood_int: number
          reflection_text: string
          sleep_quality_int: number
          stress_int: number
          window_start: string
        }[]
      }
      get_client_profile_for_therapist: {
        Args: { p_client_id: string; p_therapist_id: string }
        Returns: {
          coping_patterns: string[]
          country: string
          custom_focus_areas: string[]
          energy_level: string
          id: string
          intensity_level: string
          life_experiences: Json
          nickname: string
          support_goals: string[]
          timezone: string
        }[]
      }
      get_client_profiles_for_therapist_batch: {
        Args: { p_client_ids: string[]; p_therapist_id: string }
        Returns: {
          coping_patterns: string[]
          country: string
          custom_focus_areas: string[]
          energy_level: string
          id: string
          intensity_level: string
          life_experiences: Json
          nickname: string
          support_goals: string[]
          timezone: string
        }[]
      }
      get_client_request_preview: {
        Args: { _request_id: string }
        Returns: {
          age_range: string
          country: string
          created_at: string
          custom_goals: string[]
          display_name: string
          expires_at: string
          intake_client_age: number
          intake_current_medications: string
          intake_goals_for_therapy: string
          intake_presenting_concerns: string
          intake_relevant_history: string
          intake_safety_considerations: string
          intake_submitted_at: string
          message: string
          onboarding_goals: string[]
          pronouns: string
          request_id: string
          session_format: string
          status: string
          support_goals: string[]
          support_preference: string
          typical_availability: string
        }[]
      }
      get_client_risk_flags_for_therapist: {
        Args: { p_client_id: string; p_therapist_id: string }
        Returns: {
          created_at: string
          id: string
          reason: string
          resolved: boolean
        }[]
      }
      get_client_risk_flags_for_therapist_batch: {
        Args: { p_client_ids: string[]; p_therapist_id: string }
        Returns: {
          client_id: string
          created_at: string
          id: string
          reason: string
          resolved: boolean
        }[]
      }
      get_client_shared_entries_for_therapist: {
        Args: { p_before?: string; p_client_id: string; p_limit?: number }
        Returns: {
          before_connection: boolean
          created_at: string
          entry_data: Json
          feeling_tags: string[]
          id: string
          kind: string
          reflection_text: string
          tool_type: string
        }[]
      }
      get_client_shared_entry_for_therapist: {
        Args: { p_client_id: string; p_entry_id: string; p_kind: string }
        Returns: Json
      }
      get_client_tool_usage_for_therapist: {
        Args: { p_client_id: string; p_therapist_id: string }
        Returns: {
          last_used: string
          tool_type: string
          usage_count: number
        }[]
      }
      get_client_wellbeing_for_therapist: {
        Args: { p_client_id: string; p_days?: number; p_therapist_id: string }
        Returns: {
          created_at: string
          wellbeing_inputs: Json
        }[]
      }
      get_connected_therapist_boundaries: {
        Args: { p_therapist_user_id: string }
        Returns: Json
      }
      get_connected_therapist_details: {
        Args: { p_therapist_user_id: string }
        Returns: Json
      }
      get_connected_therapist_display: {
        Args: { p_therapist_user_id: string }
        Returns: {
          avatar_url: string
          bio: string
          display_name: string
          modality: string
        }[]
      }
      get_connected_therapist_time_zone: {
        Args: { p_therapist_user_id: string }
        Returns: string
      }
      get_dashboard_data: { Args: { p_user_id: string }; Returns: Json }
      get_demographic_aggregates: {
        Args: { p_end?: string; p_start?: string }
        Returns: Json
      }
      get_discoverable_circles: {
        Args: Record<PropertyKey, never>
        Returns: {
          agenda_template_id: string
          circle_label: string
          created_at: string
          day_of_week: number
          description: string
          id: string
          max_size: number
          schedule_text: string
          start_time: string
          timezone: string
          title: string
          topic: string
        }[]
      }
      get_discoverable_therapists: {
        Args: Record<PropertyKey, never>
        Returns: {
          accepted_client_countries: string[]
          accreditation_body: string
          accreditation_number: string
          availability_windows: Json
          client_location_note: string
          id: string
          intro_video_url: string
          lgbtq_affirming: boolean
          nickname: string
          professional_title: string
          public_accepting_clients: boolean
          public_bio: string
          public_city: string
          public_client_types: string[]
          public_country: string
          public_display_name: string
          public_focus_areas: string[]
          public_good_fit_if: string[]
          public_languages: string[]
          public_modality: string
          public_photo_url: string
          public_qualifications: string[]
          public_region: string
          public_session_format: string
          public_style_descriptors: string[]
          public_what_to_expect: string
          public_years_experience: number
          response_time_hours: number
          session_formats: string[]
          session_length_minutes: number
          therapist_avatar_url: string
          therapist_currency: string
          therapist_fees_note: string
          therapist_hourly_rate: number
          therapist_how_i_work: string
          therapist_modalities: string[]
          therapist_specialties: string[]
          therapist_verified: boolean
          timezone: string
        }[]
      }
      get_marketplace_therapists: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          lgbtq_affirming: boolean
          nickname: string
          therapist_available: boolean
          therapist_avatar_url: string
          therapist_bio: string
          therapist_hourly_rate: number
          therapist_specialties: string[]
          therapist_verified: boolean
        }[]
      }
      get_moderator_risk_flags: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          has_therapist: boolean
          id: string
          reason: string
          resolved: boolean
          user_id: string
        }[]
      }
      get_my_organization_support: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_my_sharing_choice: { Args: Record<PropertyKey, never>; Returns: Json }
      get_or_create_invite_token: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_org_license_safe: {
        Args: { p_org_id: string }
        Returns: {
          billing_period: string
          expires_at: string
          id: string
          license_type: string
          organization_id: string
          seat_count: number
          started_at: string
          used_seats: number
        }[]
      }
      get_profile_for_moderator: {
        Args: { p_moderator_id: string; p_user_id: string }
        Returns: {
          created_at: string
          id: string
          nickname: string
          strikes_count: number
        }[]
      }
      get_public_session_fee: {
        Args: { p_therapist_id: string }
        Returns: {
          amount: number
          currency: string
        }[]
      }
      get_reading_translations: {
        Args: { p_hashes: string[]; p_language: string }
        Returns: {
          source_hash: string
          translation: string
        }[]
      }
      get_requester_display_names: {
        Args: { _client_ids: string[] }
        Returns: {
          display_name: string
          id: string
        }[]
      }
      get_sharing_default_since: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_subscription_status_for_admin: {
        Args: { p_user_id?: string }
        Returns: {
          created_at: string
          id: string
          is_subscribed: boolean
          product_id: string
          subscription_end: string
          updated_at: string
          user_id: string
        }[]
      }
      get_therapist_client_count: {
        Args: { p_therapist_id: string }
        Returns: number
      }
      get_therapist_display_for_client: {
        Args: { _ids: string[] }
        Returns: {
          avatar_url: string
          display_name: string
          id: string
          professional_title: string
        }[]
      }
      get_therapist_earnings: {
        Args: { p_therapist_id: string }
        Returns: {
          approved_amount: number
          approved_sessions: number
          paid_amount: number
          paid_sessions: number
          pending_amount: number
          pending_sessions: number
        }[]
      }
      get_therapist_public_boundaries: {
        Args: { p_therapist_id: string }
        Returns: Json
      }
      get_therapist_ratings_aggregate: {
        Args: { p_therapist_ids: string[] }
        Returns: {
          avg_rating: number
          review_count: number
          therapist_user_id: string
        }[]
      }
      get_therapist_reviews_public: {
        Args: { p_therapist_user_id: string }
        Returns: {
          created_at: string
          id: string
          rating: number
          review_text: string
          reviewer_nickname: string
        }[]
      }
      get_therapist_taken_times: {
        Args: { _therapist_client_id: string }
        Returns: {
          ends_at: string
          starts_at: string
        }[]
      }
      get_users_with_strikes: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          nickname: string
          strikes_count: number
        }[]
      }
      grant_achievement: { Args: { _achievement_id: string }; Returns: boolean }
      has_active_risk_flag: { Args: { _user_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      has_signed_client_history_consent: {
        Args: { p_client: string; p_therapist: string }
        Returns: boolean
      }
      import_external_clients: { Args: { _rows: Json }; Returns: Json }
      increment_ai_chat_usage: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      increment_rate_limit: {
        Args: { p_key: string; p_window_start: string }
        Returns: number
      }
      invitation_has_account: { Args: { _token: string }; Returns: boolean }
      is_active_circle_member: {
        Args: { _circle_id: string; _user_id: string }
        Returns: boolean
      }
      is_active_moderator: { Args: { _user_id: string }; Returns: boolean }
      is_assigned_circle_moderator: {
        Args: { p_circle_id: string; p_user_id: string }
        Returns: boolean
      }
      is_circle_moderator: {
        Args: { _circle_id: string; _user_id: string }
        Returns: boolean
      }
      is_client_billing_locked: {
        Args: { p_therapist_client_id: string }
        Returns: boolean
      }
      is_founder: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_my_active_therapist: { Args: { _therapist: string }; Returns: boolean }
      is_org_admin: {
        Args: { check_org_id: string; check_user_id: string }
        Returns: boolean
      }
      is_verified_therapist: { Args: { _uid: string }; Returns: boolean }
      is_within_quiet_hours: { Args: { p_quiet_hours: Json }; Returns: boolean }
      issue_calendar_feed_token: {
        Args: { p_rotate?: boolean }
        Returns: string
      }
      join_circle: { Args: { p_circle_id: string }; Returns: string }
      join_organization_via_invite: { Args: { p_code: string }; Returns: Json }
      lookup_client_therapist_invite: {
        Args: { _token: string }
        Returns: Json
      }
      lookup_invite_token: {
        Args: { p_token: string }
        Returns: {
          expires_at: string
          therapist_display_name: string
          therapist_modality: string
          therapist_photo_url: string
          therapist_user_id: string
          used_by: string
        }[]
      }
      lookup_profile_by_email: {
        Args: { _email: string }
        Returns: {
          email: string
          id: string
          nickname: string
        }[]
      }
      mark_client_shared_seen: {
        Args: { p_client_id: string }
        Returns: string
      }
      moderator_add_strike: { Args: { p_user_id: string }; Returns: number }
      moderator_can_view_profile: {
        Args: { _moderator_id: string; _profile_id: string }
        Returns: boolean
      }
      moderator_resolve_risk_flag: {
        Args: { p_flag_id: string; p_notes?: string }
        Returns: undefined
      }
      my_org_insights_choice: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      not_their_therapist: { Args: { p_owner: string }; Returns: boolean }
      notify_admins: {
        Args: {
          p_body: string
          p_kind: string
          p_route: string
          p_title: string
        }
        Returns: undefined
      }
      notify_assignments_due_soon: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      notify_exercise_follow_ups: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      notify_safety_reviews: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      notify_sessions_tomorrow: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      org_department_wellbeing: {
        Args: { p_org_id: string }
        Returns: {
          active_members: number
          avg_mood: number
          avg_stress: number
          department_id: string
          members: number
        }[]
      }
      org_license_current: { Args: { p_org_id: string }; Returns: boolean }
      org_members_list: {
        Args: { p_org_id: string }
        Returns: {
          department_id: string
          email: string
          id: string
          joined_at: string
          nickname: string
          role: string
          user_id: string
        }[]
      }
      org_team_activity: {
        Args: { p_days?: number; p_org_id: string }
        Returns: {
          active: number
          department_id: string
          members: number
          name: string
        }[]
      }
      org_update_details: {
        Args: { p_changes: Json; p_org_id: string }
        Returns: undefined
      }
      org_wellbeing_trend: {
        Args: { p_org_id: string; p_weeks?: number }
        Returns: {
          active_members: number
          avg_mood: number
          avg_sleep: number
          avg_stress: number
          check_ins: number
          tools_completed: number
          week_start: string
        }[]
      }
      promote_circle_waitlist_member: {
        Args: { p_circle_id: string; p_user_id: string }
        Returns: undefined
      }
      promote_own_circle_membership: {
        Args: { p_circle_id: string }
        Returns: undefined
      }
      record_signup_attribution: {
        Args: {
          _landing_path: string
          _referrer: string
          _source_label: string
          _utm_campaign: string
          _utm_content: string
          _utm_medium: string
          _utm_source: string
          _utm_term: string
        }
        Returns: undefined
      }
      redeem_invite_code: { Args: { _code: string }; Returns: Json }
      report_client_limit_attempt: {
        Args: { _connection_id: string }
        Returns: boolean
      }
      resolve_invite_short_code: { Args: { p_code: string }; Returns: string }
      respond_to_therapist_invite: {
        Args: { _accept: boolean; _connection_id: string }
        Returns: undefined
      }
      revoke_calendar_feed_token: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      revoke_client_sharing_agreement: {
        Args: { p_id: string }
        Returns: undefined
      }
      rotate_invite_token: { Args: Record<PropertyKey, never>; Returns: string }
      runs_circle_with: { Args: { p_user_id: string }; Returns: boolean }
      safety_steps_on: { Args: Record<PropertyKey, never>; Returns: boolean }
      save_brief_feedback: {
        Args: { p_answer: string; p_brief_key: string; p_client_id: string }
        Returns: undefined
      }
      save_safety_record: {
        Args: {
          p_client_label: string
          p_content: Json
          p_finish?: boolean
          p_id: string
          p_kind: string
          p_review_on?: string
          p_therapist_client_id: string
        }
        Returns: string
      }
      save_therapist_client_private_details: {
        Args: { p_changes: Json; p_therapist_client_id: string }
        Returns: undefined
      }
      scan_text_for_risk: {
        Args: { p_text: string }
        Returns: {
          flagged: boolean
          terms: string[]
        }[]
      }
      seed_demo_client: { Args: { p_therapist_id: string }; Returns: string }
      session_meets_two_step: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      set_client_privacy: {
        Args: { p_kind: string; p_share: boolean }
        Returns: Json
      }
      set_own_discoverability: {
        Args: { _discoverable: boolean }
        Returns: boolean
      }
      set_session_fee_choice: {
        Args: { p_amount: number; p_currency?: string }
        Returns: undefined
      }
      share_my_earlier_entries: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      sharing_default_since: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      submit_client_request_with_intake: {
        Args: {
          _client_age?: number
          _consent_to_treat: boolean
          _current_medications: string
          _goals_for_therapy: string
          _message: string
          _presenting_concerns: string
          _relevant_history: string
          _safety_considerations: string
          _therapist_user_id: string
        }
        Returns: string
      }
      sync_session_fee: {
        Args: { p_amount: number; p_currency: string; p_therapist: string }
        Returns: undefined
      }
      take_private_client_details: {
        Args: { p_id: string; p_settings: Json }
        Returns: Json
      }
      tell_therapist_not_safe: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      therapist_accepts_card_payments: {
        Args: { _therapist_id: string }
        Returns: boolean
      }
      therapist_can_view_check_in: {
        Args: { _check_in_id: string }
        Returns: boolean
      }
      therapist_can_view_client: {
        Args: { client_uuid: string; therapist_uuid: string }
        Returns: boolean
      }
      therapist_credentials_approved: {
        Args: { _user_id: string }
        Returns: boolean
      }
      therapist_has_client_capacity: {
        Args: { p_therapist_id: string }
        Returns: boolean
      }
      therapist_may_see: {
        Args: { p_at: string; p_owner: string }
        Returns: boolean
      }
      therapist_may_see_kind: {
        Args: { p_at: string; p_kind: string; p_owner: string }
        Returns: boolean
      }
      therapist_resolve_risk_flag: {
        Args: { p_flag_id: string }
        Returns: undefined
      }
      therapist_set_active_clients: {
        Args: { p_client_ids: string[] }
        Returns: undefined
      }
      therapist_takes_cards: {
        Args: { p_therapist_id: string }
        Returns: boolean
      }
      therapist_update_client_insight: {
        Args: {
          p_acted_on?: boolean
          p_dismissed?: boolean
          p_insight_id: string
        }
        Returns: undefined
      }
      therapist_waiting_summary: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      update_my_safety_plan: {
        Args: { p_changes: Json; p_therapist_user_id: string }
        Returns: undefined
      }
      user_is_active_member_of_circle: {
        Args: { _circle_id: string; _user_id: string }
        Returns: boolean
      }
      validate_invite_code: {
        Args: { p_code: string }
        Returns: {
          expires_at: string
          organization_id: string
          uses_remaining: number
        }[]
      }
      verify_client_invitation: {
        Args: { _token: string }
        Returns: {
          expires_at: string
          invitation_id: string
          invited_email: string
          message: string
          status: string
          therapist_display_name: string
          therapist_modality: string
          therapist_photo_url: string
          therapist_user_id: string
        }[]
      }
      verify_scheduler_token: { Args: { _token: string }; Returns: boolean }
    }
    Enums: {
      app_role:
        | "user"
        | "moderator"
        | "admin"
        | "therapist"
        | "enterprise_admin"
        | "partner"
      circle_member_status: "active" | "waitlist" | "removed" | "observer"
      feedback_response: "yes" | "somewhat" | "no"
      incident_type:
        | "harassment"
        | "self_harm_language"
        | "medical_advice"
        | "boundary_violation"
        | "spam"
        | "other"
      module_status: "draft" | "published"
      therapist_between_session_model:
        | "pre_session_only"
        | "reviews_summaries"
        | "occasional"
        | "per_client"
      therapist_review_cadence:
        | "before_appointments"
        | "weekly"
        | "on_demand"
        | "never"
      wellbeing_dimension:
        | "anxiety"
        | "stress"
        | "mood"
        | "emotional_regulation"
        | "confidence"
        | "self_esteem"
        | "motivation"
        | "energy"
        | "sleep"
        | "social_connection"
        | "burnout"
        | "overthinking"
        | "relationships"
        | "work_study_stress"
        | "recovery"
        | "coping_usage"
        | "reflection_consistency"
      wellbeing_direction: "improving" | "stable" | "worsening"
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
    Enums: {
      app_role: [
        "user",
        "moderator",
        "admin",
        "therapist",
        "enterprise_admin",
        "partner",
      ],
      circle_member_status: ["active", "waitlist", "removed", "observer"],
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
      therapist_between_session_model: [
        "pre_session_only",
        "reviews_summaries",
        "occasional",
        "per_client",
      ],
      therapist_review_cadence: [
        "before_appointments",
        "weekly",
        "on_demand",
        "never",
      ],
      wellbeing_dimension: [
        "anxiety",
        "stress",
        "mood",
        "emotional_regulation",
        "confidence",
        "self_esteem",
        "motivation",
        "energy",
        "sleep",
        "social_connection",
        "burnout",
        "overthinking",
        "relationships",
        "work_study_stress",
        "recovery",
        "coping_usage",
        "reflection_consistency",
      ],
      wellbeing_direction: ["improving", "stable", "worsening"],
    },
  },
} as const

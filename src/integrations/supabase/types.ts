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
      ai_install_email_sends: {
        Row: {
          attempt_count: number
          created_at: string
          error: string | null
          id: string
          kind: string
          last_attempt_at: string | null
          purchase_id: string
          recipient_email: string
          resend_id: string | null
          sent_at: string | null
          status: string
          subject: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempt_count?: number
          created_at?: string
          error?: string | null
          id?: string
          kind: string
          last_attempt_at?: string | null
          purchase_id: string
          recipient_email: string
          resend_id?: string | null
          sent_at?: string | null
          status?: string
          subject: string
          updated_at?: string
        }
        Update: {
          attempt_count?: number
          created_at?: string
          error?: string | null
          id?: string
          kind?: string
          last_attempt_at?: string | null
          purchase_id?: string
          recipient_email?: string
          resend_id?: string | null
          sent_at?: string | null
          status?: string
          subject?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_install_email_sends_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "ai_install_purchases"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_install_portal_access: {
        Row: {
          created_at: string
          created_by: string | null
          email: string
          expires_at: string | null
          first_login_at: string | null
          full_name: string | null
          id: string
          is_active: boolean
          last_login_at: string | null
          last_magic_link_error: string | null
          last_magic_link_sent_at: string | null
          login_count: number
          magic_link_send_count: number
          platform: string
          source: string
          testimonial_prompt_dismissed_at: string | null
          testimonial_submitted_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          email: string
          expires_at?: string | null
          first_login_at?: string | null
          full_name?: string | null
          id?: string
          is_active?: boolean
          last_login_at?: string | null
          last_magic_link_error?: string | null
          last_magic_link_sent_at?: string | null
          login_count?: number
          magic_link_send_count?: number
          platform?: string
          source?: string
          testimonial_prompt_dismissed_at?: string | null
          testimonial_submitted_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          email?: string
          expires_at?: string | null
          first_login_at?: string | null
          full_name?: string | null
          id?: string
          is_active?: boolean
          last_login_at?: string | null
          last_magic_link_error?: string | null
          last_magic_link_sent_at?: string | null
          login_count?: number
          magic_link_send_count?: number
          platform?: string
          source?: string
          testimonial_prompt_dismissed_at?: string | null
          testimonial_submitted_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_install_portal_events: {
        Row: {
          access_id: string
          content_id: string | null
          event_type: string
          id: string
          occurred_at: string
          progress_percent: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_id: string
          content_id?: string | null
          event_type: string
          id?: string
          occurred_at?: string
          progress_percent?: number | null
          user_id: string
        }
        Update: {
          access_id?: string
          content_id?: string | null
          event_type?: string
          id?: string
          occurred_at?: string
          progress_percent?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_install_portal_events_access_id_fkey"
            columns: ["access_id"]
            isOneToOne: false
            referencedRelation: "ai_install_portal_access"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_install_portal_progress: {
        Row: {
          access_id: string
          completed_at: string | null
          content_id: string
          last_viewed_at: string
          max_progress: number
          started_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_id: string
          completed_at?: string | null
          content_id: string
          last_viewed_at?: string
          max_progress?: number
          started_at?: string | null
          updated_at?: string
        }
        Update: {
          access_id?: string
          completed_at?: string | null
          content_id?: string
          last_viewed_at?: string
          max_progress?: number
          started_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_install_portal_progress_access_id_fkey"
            columns: ["access_id"]
            isOneToOne: false
            referencedRelation: "ai_install_portal_access"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_install_portal_settings: {
        Row: {
          created_at: string
          id: string
          testimonial_prompt_enabled: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          testimonial_prompt_enabled?: boolean
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          testimonial_prompt_enabled?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      ai_install_portal_testimonials: {
        Row: {
          access_id: string
          consent_granted_at: string
          consent_text_version: string
          content_type: string
          created_at: string
          id: string
          notification_error: string | null
          notification_sent_at: string | null
          original_filename: string
          size_bytes: number
          status: string
          storage_path: string
          submitted_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_id: string
          consent_granted_at: string
          consent_text_version?: string
          content_type: string
          created_at?: string
          id?: string
          notification_error?: string | null
          notification_sent_at?: string | null
          original_filename: string
          size_bytes: number
          status?: string
          storage_path: string
          submitted_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          access_id?: string
          consent_granted_at?: string
          consent_text_version?: string
          content_type?: string
          created_at?: string
          id?: string
          notification_error?: string | null
          notification_sent_at?: string | null
          original_filename?: string
          size_bytes?: number
          status?: string
          storage_path?: string
          submitted_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_install_portal_testimonials_access_id_fkey"
            columns: ["access_id"]
            isOneToOne: false
            referencedRelation: "ai_install_portal_access"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_install_purchases: {
        Row: {
          amount_total: number | null
          business_name: string | null
          created_at: string
          currency: string | null
          email: string
          full_name: string | null
          id: string
          last_stripe_event_id: string
          payment_status: string
          phone: string | null
          purchased_at: string
          stripe_checkout_session_id: string
          stripe_payment_intent_id: string | null
          stripe_payment_link_id: string
          tool_choice: string
          tool_choice_raw: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_total?: number | null
          business_name?: string | null
          created_at?: string
          currency?: string | null
          email: string
          full_name?: string | null
          id?: string
          last_stripe_event_id: string
          payment_status: string
          phone?: string | null
          purchased_at: string
          stripe_checkout_session_id: string
          stripe_payment_intent_id?: string | null
          stripe_payment_link_id: string
          tool_choice?: string
          tool_choice_raw?: string | null
          updated_at?: string
        }
        Update: {
          amount_total?: number | null
          business_name?: string | null
          created_at?: string
          currency?: string | null
          email?: string
          full_name?: string | null
          id?: string
          last_stripe_event_id?: string
          payment_status?: string
          phone?: string | null
          purchased_at?: string
          stripe_checkout_session_id?: string
          stripe_payment_intent_id?: string | null
          stripe_payment_link_id?: string
          tool_choice?: string
          tool_choice_raw?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      ai_install_ready_submissions: {
        Row: {
          created_at: string
          email: string
          first_name: string
          id: string
          last_name: string
          notified_at: string | null
          notify_error: string | null
          platform: string
          screenshot_bytes: number | null
          screenshot_path: string
          screenshot_type: string | null
          submitted_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          first_name: string
          id?: string
          last_name: string
          notified_at?: string | null
          notify_error?: string | null
          platform: string
          screenshot_bytes?: number | null
          screenshot_path: string
          screenshot_type?: string | null
          submitted_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          last_name?: string
          notified_at?: string | null
          notify_error?: string | null
          platform?: string
          screenshot_bytes?: number | null
          screenshot_path?: string
          screenshot_type?: string | null
          submitted_at?: string
        }
        Relationships: []
      }
      booking_leads: {
        Row: {
          cell_phone: string | null
          committed: boolean | null
          completed: boolean | null
          created_at: string
          desired_outcome: string | null
          email: string | null
          full_name: string | null
          id: string
          investment_ready: boolean | null
          primary_carrier: string | null
          session_id: string
          source: string | null
          updated_at: string
          whats_not_working: string | null
          whats_working: string | null
        }
        ComputedFields: never
        Insert: {
          cell_phone?: string | null
          committed?: boolean | null
          completed?: boolean | null
          created_at?: string
          desired_outcome?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          investment_ready?: boolean | null
          primary_carrier?: string | null
          session_id: string
          source?: string | null
          updated_at?: string
          whats_not_working?: string | null
          whats_working?: string | null
        }
        Update: {
          cell_phone?: string | null
          committed?: boolean | null
          completed?: boolean | null
          created_at?: string
          desired_outcome?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          investment_ready?: boolean | null
          primary_carrier?: string | null
          session_id?: string
          source?: string | null
          updated_at?: string
          whats_not_working?: string | null
          whats_working?: string | null
        }
        Relationships: []
      }
      core4_entries: {
        Row: {
          balance_completed: boolean | null
          balance_note: string | null
          being_completed: boolean | null
          being_note: string | null
          body_completed: boolean | null
          body_note: string | null
          business_completed: boolean | null
          business_note: string | null
          created_at: string | null
          date: string
          id: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance_completed?: boolean | null
          balance_note?: string | null
          being_completed?: boolean | null
          being_note?: string | null
          body_completed?: boolean | null
          body_note?: string | null
          business_completed?: boolean | null
          business_note?: string | null
          created_at?: string | null
          date?: string
          id?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          balance_completed?: boolean | null
          balance_note?: string | null
          being_completed?: boolean | null
          being_note?: string | null
          body_completed?: boolean | null
          body_note?: string | null
          business_completed?: boolean | null
          business_note?: string | null
          created_at?: string | null
          date?: string
          id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      core4_monthly_missions: {
        Row: {
          created_at: string | null
          domain: string
          id: string
          items: Json | null
          month_year: string
          status: string | null
          title: string
          updated_at: string | null
          user_id: string
          weekly_measurable: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          domain: string
          id?: string
          items?: Json | null
          month_year: string
          status?: string | null
          title: string
          updated_at?: string | null
          user_id: string
          weekly_measurable?: string | null
        }
        Update: {
          created_at?: string | null
          domain?: string
          id?: string
          items?: Json | null
          month_year?: string
          status?: string | null
          title?: string
          updated_at?: string | null
          user_id?: string
          weekly_measurable?: string | null
        }
        Relationships: []
      }
      daily_frame_commitments: {
        Row: {
          completed_at: string | null
          core4_domain: string
          created_at: string
          current_state: string
          declared_commitment: string
          flow_session_id: string | null
          frame_date: string
          gratitude_balance: string
          gratitude_being: string
          gratitude_body: string
          gratitude_business: string
          id: string
          if_then_plan: string
          likely_obstacle: string
          measurable_proof: string
          status: string
          target_outcome: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          core4_domain: string
          created_at?: string
          current_state?: string
          declared_commitment?: string
          flow_session_id?: string | null
          frame_date?: string
          gratitude_balance?: string
          gratitude_being?: string
          gratitude_body?: string
          gratitude_business?: string
          id?: string
          if_then_plan?: string
          likely_obstacle?: string
          measurable_proof?: string
          status?: string
          target_outcome?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          core4_domain?: string
          created_at?: string
          current_state?: string
          declared_commitment?: string
          flow_session_id?: string | null
          frame_date?: string
          gratitude_balance?: string
          gratitude_being?: string
          gratitude_body?: string
          gratitude_business?: string
          id?: string
          if_then_plan?: string
          likely_obstacle?: string
          measurable_proof?: string
          status?: string
          target_outcome?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_frame_commitments_flow_session_id_fkey"
            columns: ["flow_session_id"]
            isOneToOne: false
            referencedRelation: "flow_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      directive_applications: {
        Row: {
          agency_name: string | null
          cell_phone: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          message: string | null
          program: string
          state: string | null
        }
        ComputedFields: never
        Insert: {
          agency_name?: string | null
          cell_phone?: string | null
          created_at?: string
          email: string
          full_name: string
          id?: string
          message?: string | null
          program?: string
          state?: string | null
        }
        Update: {
          agency_name?: string | null
          cell_phone?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          message?: string | null
          program?: string
          state?: string | null
        }
        Relationships: []
      }
      eight_week_payments: {
        Row: {
          amount_paid: number | null
          created_at: string
          paid_at: string
          stripe_invoice_id: string
          stripe_subscription_id: string
        }
        ComputedFields: never
        Insert: {
          amount_paid?: number | null
          created_at?: string
          paid_at: string
          stripe_invoice_id: string
          stripe_subscription_id: string
        }
        Update: {
          amount_paid?: number | null
          created_at?: string
          paid_at?: string
          stripe_invoice_id?: string
          stripe_subscription_id?: string
        }
        Relationships: []
      }
      eight_week_purchases: {
        Row: {
          amount_total: number | null
          cancel_reminder_sent_at: string | null
          created_at: string
          currency: string | null
          email: string | null
          full_name: string | null
          id: string
          phone: string | null
          plan: string
          purchase_email_sent_at: string | null
          purchased_at: string
          stripe_checkout_session_id: string
          stripe_payment_link_id: string
          stripe_subscription_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_total?: number | null
          cancel_reminder_sent_at?: string | null
          created_at?: string
          currency?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          plan: string
          purchase_email_sent_at?: string | null
          purchased_at: string
          stripe_checkout_session_id: string
          stripe_payment_link_id: string
          stripe_subscription_id?: string | null
        }
        Update: {
          amount_total?: number | null
          cancel_reminder_sent_at?: string | null
          created_at?: string
          currency?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          plan?: string
          purchase_email_sent_at?: string | null
          purchased_at?: string
          stripe_checkout_session_id?: string
          stripe_payment_link_id?: string
          stripe_subscription_id?: string | null
        }
        Relationships: []
      }
      flow_challenge_logs: {
        Row: {
          ai_challenge: string | null
          created_at: string | null
          id: string
          original_response: string | null
          question_id: string
          revised_response: string | null
          session_id: string
          user_action: string | null
        }
        ComputedFields: never
        Insert: {
          ai_challenge?: string | null
          created_at?: string | null
          id?: string
          original_response?: string | null
          question_id: string
          revised_response?: string | null
          session_id: string
          user_action?: string | null
        }
        Update: {
          ai_challenge?: string | null
          created_at?: string | null
          id?: string
          original_response?: string | null
          question_id?: string
          revised_response?: string | null
          session_id?: string
          user_action?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "flow_challenge_logs_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "flow_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      flow_coach_attempts: {
        Row: {
          answer_hash: string | null
          coach_message_id: string | null
          created_at: string
          flow_session_id: string
          id: string
          latency_ms: number
          model: string | null
          outcome: string
          provider_attempts: number
          question_id: string
          reason: string | null
          request_kind: string
        }
        ComputedFields: never
        Insert: {
          answer_hash?: string | null
          coach_message_id?: string | null
          created_at?: string
          flow_session_id: string
          id?: string
          latency_ms?: number
          model?: string | null
          outcome: string
          provider_attempts?: number
          question_id: string
          reason?: string | null
          request_kind: string
        }
        Update: {
          answer_hash?: string | null
          coach_message_id?: string | null
          created_at?: string
          flow_session_id?: string
          id?: string
          latency_ms?: number
          model?: string | null
          outcome?: string
          provider_attempts?: number
          question_id?: string
          reason?: string | null
          request_kind?: string
        }
        Relationships: [
          {
            foreignKeyName: "flow_coach_attempts_coach_message_id_fkey"
            columns: ["coach_message_id"]
            isOneToOne: false
            referencedRelation: "flow_coach_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "flow_coach_attempts_flow_session_id_fkey"
            columns: ["flow_session_id"]
            isOneToOne: false
            referencedRelation: "flow_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      flow_coach_messages: {
        Row: {
          answer_excerpt: string | null
          answer_hash: string | null
          created_at: string
          flow_session_id: string
          id: string
          input_tokens: number | null
          memory_refs: NonNullable<Json>
          model: string | null
          output_tokens: number | null
          probe: string | null
          probe_answer: string | null
          probe_answered_at: string | null
          question_id: string
          reflection: string
          resolution: string | null
          working_thesis: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          answer_excerpt?: string | null
          answer_hash?: string | null
          created_at?: string
          flow_session_id: string
          id?: string
          input_tokens?: number | null
          memory_refs?: NonNullable<Json>
          model?: string | null
          output_tokens?: number | null
          probe?: string | null
          probe_answer?: string | null
          probe_answered_at?: string | null
          question_id: string
          reflection: string
          resolution?: string | null
          working_thesis?: NonNullable<Json>
        }
        Update: {
          answer_excerpt?: string | null
          answer_hash?: string | null
          created_at?: string
          flow_session_id?: string
          id?: string
          input_tokens?: number | null
          memory_refs?: NonNullable<Json>
          model?: string | null
          output_tokens?: number | null
          probe?: string | null
          probe_answer?: string | null
          probe_answered_at?: string | null
          question_id?: string
          reflection?: string
          resolution?: string | null
          working_thesis?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "flow_coach_messages_flow_session_id_fkey"
            columns: ["flow_session_id"]
            isOneToOne: false
            referencedRelation: "flow_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      flow_member_insights: {
        Row: {
          claim: string | null
          content: string
          created_at: string
          flow_slug: string | null
          id: string
          kind: string
          last_referenced_at: string | null
          salience: number
          session_title: string | null
          source_session_id: string
          step_key: string | null
          theme: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          claim?: string | null
          content: string
          created_at?: string
          flow_slug?: string | null
          id?: string
          kind: string
          last_referenced_at?: string | null
          salience?: number
          session_title?: string | null
          source_session_id: string
          step_key?: string | null
          theme?: string | null
          user_id: string
        }
        Update: {
          claim?: string | null
          content?: string
          created_at?: string
          flow_slug?: string | null
          id?: string
          kind?: string
          last_referenced_at?: string | null
          salience?: number
          session_title?: string | null
          source_session_id?: string
          step_key?: string | null
          theme?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "flow_member_insights_source_session_id_fkey"
            columns: ["source_session_id"]
            isOneToOne: false
            referencedRelation: "flow_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      flow_profiles: {
        Row: {
          accountability_style: string | null
          background_notes: string | null
          coach_memory_announced_at: string | null
          coach_memory_paused: boolean
          core_values: string[] | null
          core_values_context: string | null
          created_at: string | null
          current_challenges: string | null
          current_goals: string | null
          faith_tradition: string | null
          feedback_preference: string | null
          full_name: string | null
          growth_edge: string | null
          guided_interview_confirmed_at: string | null
          guided_interview_session_id: string | null
          guided_interview_version: number | null
          id: string
          life_roles: string[] | null
          life_roles_context: string | null
          overwhelm_response: string | null
          peak_state: string | null
          preferred_name: string | null
          spiritual_beliefs: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accountability_style?: string | null
          background_notes?: string | null
          coach_memory_announced_at?: string | null
          coach_memory_paused?: boolean
          core_values?: string[] | null
          core_values_context?: string | null
          created_at?: string | null
          current_challenges?: string | null
          current_goals?: string | null
          faith_tradition?: string | null
          feedback_preference?: string | null
          full_name?: string | null
          growth_edge?: string | null
          guided_interview_confirmed_at?: string | null
          guided_interview_session_id?: string | null
          guided_interview_version?: number | null
          id?: string
          life_roles?: string[] | null
          life_roles_context?: string | null
          overwhelm_response?: string | null
          peak_state?: string | null
          preferred_name?: string | null
          spiritual_beliefs?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          accountability_style?: string | null
          background_notes?: string | null
          coach_memory_announced_at?: string | null
          coach_memory_paused?: boolean
          core_values?: string[] | null
          core_values_context?: string | null
          created_at?: string | null
          current_challenges?: string | null
          current_goals?: string | null
          faith_tradition?: string | null
          feedback_preference?: string | null
          full_name?: string | null
          growth_edge?: string | null
          guided_interview_confirmed_at?: string | null
          guided_interview_session_id?: string | null
          guided_interview_version?: number | null
          id?: string
          life_roles?: string[] | null
          life_roles_context?: string | null
          overwhelm_response?: string | null
          peak_state?: string | null
          preferred_name?: string | null
          spiritual_beliefs?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "flow_profiles_guided_interview_session_id_fkey"
            columns: ["guided_interview_session_id"]
            isOneToOne: false
            referencedRelation: "flow_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      flow_sessions: {
        Row: {
          agent_metadata: Json | null
          ai_analysis_json: Json | null
          analysis_generation_completed_at: string | null
          analysis_generation_started_at: string | null
          completed_at: string | null
          created_at: string | null
          current_question_id: string | null
          domain: string | null
          flow_template_id: string
          id: string
          pdf_url: string | null
          responses_json: NonNullable<Json>
          session_token: string
          status: string | null
          title: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          agent_metadata?: Json | null
          ai_analysis_json?: Json | null
          analysis_generation_completed_at?: string | null
          analysis_generation_started_at?: string | null
          completed_at?: string | null
          created_at?: string | null
          current_question_id?: string | null
          domain?: string | null
          flow_template_id: string
          id?: string
          pdf_url?: string | null
          responses_json?: NonNullable<Json>
          session_token?: string
          status?: string | null
          title?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          agent_metadata?: Json | null
          ai_analysis_json?: Json | null
          analysis_generation_completed_at?: string | null
          analysis_generation_started_at?: string | null
          completed_at?: string | null
          created_at?: string | null
          current_question_id?: string | null
          domain?: string | null
          flow_template_id?: string
          id?: string
          pdf_url?: string | null
          responses_json?: NonNullable<Json>
          session_token?: string
          status?: string | null
          title?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "flow_sessions_flow_template_id_fkey"
            columns: ["flow_template_id"]
            isOneToOne: false
            referencedRelation: "flow_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      flow_shares: {
        Row: {
          created_at: string
          created_by_user_id: string
          flow_session_id: string
          id: string
          pdf_path: string
          revoked: boolean
          token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by_user_id: string
          flow_session_id: string
          id?: string
          pdf_path: string
          revoked?: boolean
          token?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by_user_id?: string
          flow_session_id?: string
          id?: string
          pdf_path?: string
          revoked?: boolean
          token?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "flow_shares_flow_session_id_fkey"
            columns: ["flow_session_id"]
            isOneToOne: false
            referencedRelation: "flow_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      flow_templates: {
        Row: {
          ai_analysis_prompt: string | null
          ai_challenge_enabled: boolean | null
          ai_challenge_intensity: string | null
          coach_depth_enabled: boolean
          coach_enabled: boolean
          coach_intensity: string
          coach_max_probes: number
          coach_prompt: string | null
          coach_question_notes: NonNullable<Json>
          color: string | null
          created_at: string | null
          description: string | null
          display_order: number | null
          icon: string | null
          id: string
          is_active: boolean | null
          name: string
          questions_json: NonNullable<Json>
          slug: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          ai_analysis_prompt?: string | null
          ai_challenge_enabled?: boolean | null
          ai_challenge_intensity?: string | null
          coach_depth_enabled?: boolean
          coach_enabled?: boolean
          coach_intensity?: string
          coach_max_probes?: number
          coach_prompt?: string | null
          coach_question_notes?: NonNullable<Json>
          color?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          questions_json?: NonNullable<Json>
          slug: string
          updated_at?: string | null
        }
        Update: {
          ai_analysis_prompt?: string | null
          ai_challenge_enabled?: boolean | null
          ai_challenge_intensity?: string | null
          coach_depth_enabled?: boolean
          coach_enabled?: boolean
          coach_intensity?: string
          coach_max_probes?: number
          coach_prompt?: string | null
          coach_question_notes?: NonNullable<Json>
          color?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          questions_json?: NonNullable<Json>
          slug?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      focus_items: {
        Row: {
          column_order: number
          column_status: string
          completed: boolean
          completed_at: string | null
          completion_feeling: string | null
          completion_proof: string | null
          created_at: string
          description: string | null
          domain: string | null
          id: string
          priority_level: string
          scheduled_date: string | null
          scheduled_time: string | null
          source_name: string | null
          source_session_id: string | null
          source_type: string | null
          sub_tag_id: string | null
          title: string
          updated_at: string
          user_id: string
          week_key: string | null
          zone: string
        }
        ComputedFields: never
        Insert: {
          column_order?: number
          column_status?: string
          completed?: boolean
          completed_at?: string | null
          completion_feeling?: string | null
          completion_proof?: string | null
          created_at?: string
          description?: string | null
          domain?: string | null
          id?: string
          priority_level?: string
          scheduled_date?: string | null
          scheduled_time?: string | null
          source_name?: string | null
          source_session_id?: string | null
          source_type?: string | null
          sub_tag_id?: string | null
          title: string
          updated_at?: string
          user_id: string
          week_key?: string | null
          zone?: string
        }
        Update: {
          column_order?: number
          column_status?: string
          completed?: boolean
          completed_at?: string | null
          completion_feeling?: string | null
          completion_proof?: string | null
          created_at?: string
          description?: string | null
          domain?: string | null
          id?: string
          priority_level?: string
          scheduled_date?: string | null
          scheduled_time?: string | null
          source_name?: string | null
          source_session_id?: string | null
          source_type?: string | null
          sub_tag_id?: string | null
          title?: string
          updated_at?: string
          user_id?: string
          week_key?: string | null
          zone?: string
        }
        Relationships: [
          {
            foreignKeyName: "focus_items_source_session_id_fkey"
            columns: ["source_session_id"]
            isOneToOne: false
            referencedRelation: "flow_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "focus_items_sub_tag_id_fkey"
            columns: ["sub_tag_id"]
            isOneToOne: false
            referencedRelation: "playbook_tags"
            referencedColumns: ["id"]
          },
        ]
      }
      funnel_leads: {
        Row: {
          agency: string | null
          alternative: string | null
          answers: NonNullable<Json>
          created_at: string
          email: string
          event_id: string | null
          ghl_status: string | null
          id: string
          kind: string
          name: string | null
          notify_status: string | null
          offer: string | null
          phone: string | null
          prescription: string | null
          route: string | null
          rule: string | null
          url: string | null
          utm: NonNullable<Json>
          visitor_id: string
        }
        ComputedFields: never
        Insert: {
          agency?: string | null
          alternative?: string | null
          answers?: NonNullable<Json>
          created_at?: string
          email: string
          event_id?: string | null
          ghl_status?: string | null
          id?: string
          kind: string
          name?: string | null
          notify_status?: string | null
          offer?: string | null
          phone?: string | null
          prescription?: string | null
          route?: string | null
          rule?: string | null
          url?: string | null
          utm?: NonNullable<Json>
          visitor_id: string
        }
        Update: {
          agency?: string | null
          alternative?: string | null
          answers?: NonNullable<Json>
          created_at?: string
          email?: string
          event_id?: string | null
          ghl_status?: string | null
          id?: string
          kind?: string
          name?: string | null
          notify_status?: string | null
          offer?: string | null
          phone?: string | null
          prescription?: string | null
          route?: string | null
          rule?: string | null
          url?: string | null
          utm?: NonNullable<Json>
          visitor_id?: string
        }
        Relationships: []
      }
      life_targets_brainstorm: {
        Row: {
          clarity_score: number | null
          created_at: string
          domain: string
          id: string
          is_primary: boolean | null
          is_selected: boolean | null
          quarter: string
          rewritten_target: string | null
          session_id: string | null
          target_text: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          clarity_score?: number | null
          created_at?: string
          domain: string
          id?: string
          is_primary?: boolean | null
          is_selected?: boolean | null
          quarter: string
          rewritten_target?: string | null
          session_id?: string | null
          target_text: string
          updated_at?: string
          user_id: string
        }
        Update: {
          clarity_score?: number | null
          created_at?: string
          domain?: string
          id?: string
          is_primary?: boolean | null
          is_selected?: boolean | null
          quarter?: string
          rewritten_target?: string | null
          session_id?: string | null
          target_text?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      life_targets_quarterly: {
        Row: {
          balance_action_pool: Json | null
          balance_daily_actions: Json | null
          balance_daily_habit: string | null
          balance_monthly_missions: Json | null
          balance_narrative: string | null
          balance_narrative2: string | null
          balance_primary_is_target1: boolean | null
          balance_target: string | null
          balance_target2: string | null
          being_action_pool: Json | null
          being_daily_actions: Json | null
          being_daily_habit: string | null
          being_monthly_missions: Json | null
          being_narrative: string | null
          being_narrative2: string | null
          being_primary_is_target1: boolean | null
          being_target: string | null
          being_target2: string | null
          body_action_pool: Json | null
          body_daily_actions: Json | null
          body_daily_habit: string | null
          body_monthly_missions: Json | null
          body_narrative: string | null
          body_narrative2: string | null
          body_primary_is_target1: boolean | null
          body_target: string | null
          body_target2: string | null
          business_action_pool: Json | null
          business_daily_actions: Json | null
          business_daily_habit: string | null
          business_monthly_missions: Json | null
          business_narrative: string | null
          business_narrative2: string | null
          business_primary_is_target1: boolean | null
          business_target: string | null
          business_target2: string | null
          created_at: string
          daily_proof_reviewed_at: string | null
          id: string
          quarter: string
          raw_session_data: Json | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance_action_pool?: Json | null
          balance_daily_actions?: Json | null
          balance_daily_habit?: string | null
          balance_monthly_missions?: Json | null
          balance_narrative?: string | null
          balance_narrative2?: string | null
          balance_primary_is_target1?: boolean | null
          balance_target?: string | null
          balance_target2?: string | null
          being_action_pool?: Json | null
          being_daily_actions?: Json | null
          being_daily_habit?: string | null
          being_monthly_missions?: Json | null
          being_narrative?: string | null
          being_narrative2?: string | null
          being_primary_is_target1?: boolean | null
          being_target?: string | null
          being_target2?: string | null
          body_action_pool?: Json | null
          body_daily_actions?: Json | null
          body_daily_habit?: string | null
          body_monthly_missions?: Json | null
          body_narrative?: string | null
          body_narrative2?: string | null
          body_primary_is_target1?: boolean | null
          body_target?: string | null
          body_target2?: string | null
          business_action_pool?: Json | null
          business_daily_actions?: Json | null
          business_daily_habit?: string | null
          business_monthly_missions?: Json | null
          business_narrative?: string | null
          business_narrative2?: string | null
          business_primary_is_target1?: boolean | null
          business_target?: string | null
          business_target2?: string | null
          created_at?: string
          daily_proof_reviewed_at?: string | null
          id?: string
          quarter: string
          raw_session_data?: Json | null
          updated_at?: string
          user_id: string
        }
        Update: {
          balance_action_pool?: Json | null
          balance_daily_actions?: Json | null
          balance_daily_habit?: string | null
          balance_monthly_missions?: Json | null
          balance_narrative?: string | null
          balance_narrative2?: string | null
          balance_primary_is_target1?: boolean | null
          balance_target?: string | null
          balance_target2?: string | null
          being_action_pool?: Json | null
          being_daily_actions?: Json | null
          being_daily_habit?: string | null
          being_monthly_missions?: Json | null
          being_narrative?: string | null
          being_narrative2?: string | null
          being_primary_is_target1?: boolean | null
          being_target?: string | null
          being_target2?: string | null
          body_action_pool?: Json | null
          body_daily_actions?: Json | null
          body_daily_habit?: string | null
          body_monthly_missions?: Json | null
          body_narrative?: string | null
          body_narrative2?: string | null
          body_primary_is_target1?: boolean | null
          body_target?: string | null
          body_target2?: string | null
          business_action_pool?: Json | null
          business_daily_actions?: Json | null
          business_daily_habit?: string | null
          business_monthly_missions?: Json | null
          business_narrative?: string | null
          business_narrative2?: string | null
          business_primary_is_target1?: boolean | null
          business_target?: string | null
          business_target2?: string | null
          created_at?: string
          daily_proof_reviewed_at?: string | null
          id?: string
          quarter?: string
          raw_session_data?: Json | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      member_emails: {
        Row: {
          created_at: string
          email: string
          error: string | null
          id: string
          kind: string
          member_id: string
          ref_key: string
          resend_id: string | null
          sent_at: string | null
          status: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          error?: string | null
          id?: string
          kind: string
          member_id: string
          ref_key: string
          resend_id?: string | null
          sent_at?: string | null
          status?: string
          subject: string
        }
        Update: {
          created_at?: string
          email?: string
          error?: string | null
          id?: string
          kind?: string
          member_id?: string
          ref_key?: string
          resend_id?: string | null
          sent_at?: string | null
          status?: string
          subject?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_emails_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      members: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          is_active: boolean
          is_admin: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          full_name: string
          id: string
          is_active?: boolean
          is_admin?: boolean
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          is_active?: boolean
          is_admin?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      mirror_drip_sends: {
        Row: {
          cancel_reason: string | null
          cancelled_at: string | null
          created_at: string
          day_offset: number
          email: string
          id: string
          resend_id: string | null
          scheduled_at: string | null
          send_error: string | null
          status: string
          submission_id: string
          tier: string
          weakest_pillar: string
        }
        ComputedFields: never
        Insert: {
          cancel_reason?: string | null
          cancelled_at?: string | null
          created_at?: string
          day_offset: number
          email: string
          id?: string
          resend_id?: string | null
          scheduled_at?: string | null
          send_error?: string | null
          status?: string
          submission_id: string
          tier: string
          weakest_pillar: string
        }
        Update: {
          cancel_reason?: string | null
          cancelled_at?: string | null
          created_at?: string
          day_offset?: number
          email?: string
          id?: string
          resend_id?: string | null
          scheduled_at?: string | null
          send_error?: string | null
          status?: string
          submission_id?: string
          tier?: string
          weakest_pillar?: string
        }
        Relationships: [
          {
            foreignKeyName: "mirror_drip_sends_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "mirror_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      mirror_submissions: {
        Row: {
          carrier: string
          created_at: string
          device_type: string | null
          email: string
          fbclid: string | null
          full_name: string
          gclid: string | null
          id: string
          landing_path: string | null
          phone: string
          pillar_scores: NonNullable<Json>
          question_scores: NonNullable<Json>
          referrer: string | null
          tier: string
          total_score: number
          user_agent: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
          weakest_pillar: string
        }
        ComputedFields: never
        Insert: {
          carrier: string
          created_at?: string
          device_type?: string | null
          email: string
          fbclid?: string | null
          full_name: string
          gclid?: string | null
          id?: string
          landing_path?: string | null
          phone: string
          pillar_scores: NonNullable<Json>
          question_scores: NonNullable<Json>
          referrer?: string | null
          tier: string
          total_score: number
          user_agent?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          weakest_pillar: string
        }
        Update: {
          carrier?: string
          created_at?: string
          device_type?: string | null
          email?: string
          fbclid?: string | null
          full_name?: string
          gclid?: string | null
          id?: string
          landing_path?: string | null
          phone?: string
          pillar_scores?: NonNullable<Json>
          question_scores?: NonNullable<Json>
          referrer?: string | null
          tier?: string
          total_score?: number
          user_agent?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          weakest_pillar?: string
        }
        Relationships: []
      }
      note_folders: {
        Row: {
          created_at: string
          id: string
          name: string
          sort_order: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          sort_order?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          sort_order?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notes: {
        Row: {
          body: NonNullable<Json>
          body_text: string
          created_at: string
          deleted_at: string | null
          folder_id: string | null
          id: string
          is_favorite: boolean
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: NonNullable<Json>
          body_text?: string
          created_at?: string
          deleted_at?: string | null
          folder_id?: string | null
          id?: string
          is_favorite?: boolean
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          body?: NonNullable<Json>
          body_text?: string
          created_at?: string
          deleted_at?: string | null
          folder_id?: string | null
          id?: string
          is_favorite?: boolean
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notes_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "note_folders"
            referencedColumns: ["id"]
          },
        ]
      }
      playbook_tags: {
        Row: {
          created_at: string
          domain: string
          id: string
          is_active: boolean
          name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          domain: string
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          domain?: string
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      theta_affirmations: {
        Row: {
          approved: boolean
          category: string
          created_at: string
          edited: boolean
          id: string
          order_index: number | null
          session_id: string
          target_id: string | null
          text: string
          tone: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          approved?: boolean
          category: string
          created_at?: string
          edited?: boolean
          id?: string
          order_index?: number | null
          session_id: string
          target_id?: string | null
          text: string
          tone: string
          updated_at?: string
          user_id: string
        }
        Update: {
          approved?: boolean
          category?: string
          created_at?: string
          edited?: boolean
          id?: string
          order_index?: number | null
          session_id?: string
          target_id?: string | null
          text?: string
          tone?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "theta_affirmations_target_id_fkey"
            columns: ["target_id"]
            isOneToOne: false
            referencedRelation: "theta_targets"
            referencedColumns: ["id"]
          },
        ]
      }
      theta_targets: {
        Row: {
          balance: string | null
          being: string | null
          body: string | null
          business: string | null
          created_at: string
          id: string
          session_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance?: string | null
          being?: string | null
          body?: string | null
          business?: string | null
          created_at?: string
          id?: string
          session_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: string | null
          being?: string | null
          body?: string | null
          business?: string | null
          created_at?: string
          id?: string
          session_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      theta_tracks: {
        Row: {
          completed_at: string | null
          created_at: string | null
          duration_minutes: number | null
          error_message: string | null
          id: string
          session_id: string
          status: string
          user_id: string
          voice_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string | null
          duration_minutes?: number | null
          error_message?: string | null
          id?: string
          session_id: string
          status: string
          user_id: string
          voice_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string | null
          duration_minutes?: number | null
          error_message?: string | null
          id?: string
          session_id?: string
          status?: string
          user_id?: string
          voice_id?: string
        }
        Relationships: []
      }
      vsl_events: {
        Row: {
          created_at: string
          email: string | null
          event: string
          event_id: string
          fbclid: string | null
          gclid: string | null
          id: number
          landing_path: string | null
          offer: string | null
          referrer: string | null
          url: string | null
          user_agent: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          value: string | null
          video_id: string | null
          visitor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          event: string
          event_id: string
          fbclid?: string | null
          gclid?: string | null
          id?: never
          landing_path?: string | null
          offer?: string | null
          referrer?: string | null
          url?: string | null
          user_agent?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          value?: string | null
          video_id?: string | null
          visitor_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          event?: string
          event_id?: string
          fbclid?: string | null
          gclid?: string | null
          id?: never
          landing_path?: string | null
          offer?: string | null
          referrer?: string | null
          url?: string | null
          user_agent?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          value?: string | null
          video_id?: string | null
          visitor_id?: string
        }
        Relationships: []
      }
      weekly_flow_reflections: {
        Row: {
          content_source_hash: string | null
          created_at: string
          generated_at: string | null
          generation_started_at: string | null
          generation_status: string
          id: string
          last_error: string | null
          model: string | null
          prompt_version: string | null
          range_end_at: string
          range_start_at: string
          reflection_json: NonNullable<Json>
          source_count: number
          source_day_count: number
          source_hash: string
          source_session_ids: string[]
          source_version: number
          timezone: string
          updated_at: string
          user_id: string
          week_end: string
          week_key: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          content_source_hash?: string | null
          created_at?: string
          generated_at?: string | null
          generation_started_at?: string | null
          generation_status?: string
          id?: string
          last_error?: string | null
          model?: string | null
          prompt_version?: string | null
          range_end_at: string
          range_start_at: string
          reflection_json?: NonNullable<Json>
          source_count?: number
          source_day_count?: number
          source_hash: string
          source_session_ids?: string[]
          source_version?: number
          timezone: string
          updated_at?: string
          user_id: string
          week_end: string
          week_key: string
          week_start: string
        }
        Update: {
          content_source_hash?: string | null
          created_at?: string
          generated_at?: string | null
          generation_started_at?: string | null
          generation_status?: string
          id?: string
          last_error?: string | null
          model?: string | null
          prompt_version?: string | null
          range_end_at?: string
          range_start_at?: string
          reflection_json?: NonNullable<Json>
          source_count?: number
          source_day_count?: number
          source_hash?: string
          source_session_ids?: string[]
          source_version?: number
          timezone?: string
          updated_at?: string
          user_id?: string
          week_end?: string
          week_key?: string
          week_start?: string
        }
        Relationships: []
      }
      weekly_reviews: {
        Row: {
          analysis_generation_completed_at: string | null
          analysis_generation_started_at: string | null
          coaching_analysis: string | null
          completed_at: string | null
          core4_points: number
          created_at: string | null
          current_step: number
          domain_reflections: Json | null
          flow_points: number
          gratitude_note: string | null
          id: string
          next_week_one_big_thing: string | null
          playbook_points: number
          status: string
          total_points: number
          updated_at: string | null
          user_id: string
          week_key: string
        }
        ComputedFields: never
        Insert: {
          analysis_generation_completed_at?: string | null
          analysis_generation_started_at?: string | null
          coaching_analysis?: string | null
          completed_at?: string | null
          core4_points?: number
          created_at?: string | null
          current_step?: number
          domain_reflections?: Json | null
          flow_points?: number
          gratitude_note?: string | null
          id?: string
          next_week_one_big_thing?: string | null
          playbook_points?: number
          status?: string
          total_points?: number
          updated_at?: string | null
          user_id: string
          week_key: string
        }
        Update: {
          analysis_generation_completed_at?: string | null
          analysis_generation_started_at?: string | null
          coaching_analysis?: string | null
          completed_at?: string | null
          core4_points?: number
          created_at?: string | null
          current_step?: number
          domain_reflections?: Json | null
          flow_points?: number
          gratitude_note?: string | null
          id?: string
          next_week_one_big_thing?: string | null
          playbook_points?: number
          status?: string
          total_points?: number
          updated_at?: string | null
          user_id?: string
          week_key?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      confirm_my_flow_profile_interview: {
        Args: { p_profile: Json; p_session_id: string }
        Returns: {
          accountability_style: string | null
          background_notes: string | null
          coach_memory_announced_at: string | null
          coach_memory_paused: boolean
          core_values: string[] | null
          core_values_context: string | null
          created_at: string | null
          current_challenges: string | null
          current_goals: string | null
          faith_tradition: string | null
          feedback_preference: string | null
          full_name: string | null
          growth_edge: string | null
          guided_interview_confirmed_at: string | null
          guided_interview_session_id: string | null
          guided_interview_version: number | null
          id: string
          life_roles: string[] | null
          life_roles_context: string | null
          overwhelm_response: string | null
          peak_state: string | null
          preferred_name: string | null
          spiritual_beliefs: string | null
          updated_at: string | null
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "flow_profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      delete_my_flow_coach_memory: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      delete_my_flow_session: {
        Args: { p_session_id: string }
        Returns: undefined
      }
      get_power_play_count: {
        Args: { p_date?: string; p_exclude_id?: string; p_user_id?: string }
        Returns: number
      }
      is_active_member: { Args: { uid: string }; Returns: boolean }
      is_admin_member: { Args: { uid: string }; Returns: boolean }
      reset_my_core4_month: { Args: { p_month_year: string }; Returns: number }
      reset_my_life_targets_quarter: {
        Args: { p_quarter: string }
        Returns: undefined
      }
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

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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      agent_requests: {
        Row: {
          created_at: string | null
          form_data: Json | null
          id: string
          status: string | null
          updated_at: string | null
          user_id: string
          workspace_id: string
        }
        Insert: {
          created_at?: string | null
          form_data?: Json | null
          id?: string
          status?: string | null
          updated_at?: string | null
          user_id: string
          workspace_id: string
        }
        Update: {
          created_at?: string | null
          form_data?: Json | null
          id?: string
          status?: string | null
          updated_at?: string | null
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_requests_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      budget_planner: {
        Row: {
          calculations: Json
          created_at: string | null
          current_budget: Json
          homeowner_budget: Json
          id: string
          updated_at: string | null
          user_id: string
          workspace_id: string | null
        }
        Insert: {
          calculations?: Json
          created_at?: string | null
          current_budget?: Json
          homeowner_budget?: Json
          id?: string
          updated_at?: string | null
          user_id: string
          workspace_id?: string | null
        }
        Update: {
          calculations?: Json
          created_at?: string | null
          current_budget?: Json
          homeowner_budget?: Json
          id?: string
          updated_at?: string | null
          user_id?: string
          workspace_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "budget_planner_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      cobuyer_invitations: {
        Row: {
          accepted_at: string | null
          accepted_by: string | null
          created_at: string | null
          expires_at: string
          id: string
          invitation_token: string
          invitee_email: string
          inviter_email: string | null
          inviter_name: string | null
          inviter_user_id: string
          message: string | null
          status: string
          updated_at: string | null
          workspace_id: string
        }
        Insert: {
          accepted_at?: string | null
          accepted_by?: string | null
          created_at?: string | null
          expires_at?: string
          id?: string
          invitation_token?: string
          invitee_email: string
          inviter_email?: string | null
          inviter_name?: string | null
          inviter_user_id: string
          message?: string | null
          status?: string
          updated_at?: string | null
          workspace_id: string
        }
        Update: {
          accepted_at?: string | null
          accepted_by?: string | null
          created_at?: string | null
          expires_at?: string
          id?: string
          invitation_token?: string
          invitee_email?: string
          inviter_email?: string | null
          inviter_name?: string | null
          inviter_user_id?: string
          message?: string | null
          status?: string
          updated_at?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cobuyer_invitations_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      down_payment_tracker: {
        Row: {
          accounts: Json | null
          calculations: Json | null
          contributions: Json | null
          created_at: string | null
          goal: Json | null
          id: string
          milestones: Json | null
          updated_at: string | null
          user_id: string
          workspace_id: string | null
        }
        Insert: {
          accounts?: Json | null
          calculations?: Json | null
          contributions?: Json | null
          created_at?: string | null
          goal?: Json | null
          id?: string
          milestones?: Json | null
          updated_at?: string | null
          user_id: string
          workspace_id?: string | null
        }
        Update: {
          accounts?: Json | null
          calculations?: Json | null
          contributions?: Json | null
          created_at?: string | null
          goal?: Json | null
          id?: string
          milestones?: Json | null
          updated_at?: string | null
          user_id?: string
          workspace_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "down_payment_tracker_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      dream_home_preferences: {
        Row: {
          backyard: string | null
          basement_priority: string | null
          bathrooms: string | null
          bedrooms: string | null
          completed_at: string | null
          construction_status: string | null
          created_at: string | null
          id: string
          is_complete: boolean | null
          max_commute: string | null
          max_condo_fees: number | null
          neighborhood_vibe: string | null
          notes: string | null
          outdoor_space_priority: string | null
          parking_priority: string | null
          preferred_cities: string[] | null
          price_max: number | null
          price_min: number | null
          property_types: string[] | null
          school_proximity_importance: string | null
          timeline: string | null
          updated_at: string | null
          user_id: string
          walkability_importance: string | null
          workspace_id: string | null
        }
        Insert: {
          backyard?: string | null
          basement_priority?: string | null
          bathrooms?: string | null
          bedrooms?: string | null
          completed_at?: string | null
          construction_status?: string | null
          created_at?: string | null
          id?: string
          is_complete?: boolean | null
          max_commute?: string | null
          max_condo_fees?: number | null
          neighborhood_vibe?: string | null
          notes?: string | null
          outdoor_space_priority?: string | null
          parking_priority?: string | null
          preferred_cities?: string[] | null
          price_max?: number | null
          price_min?: number | null
          property_types?: string[] | null
          school_proximity_importance?: string | null
          timeline?: string | null
          updated_at?: string | null
          user_id: string
          walkability_importance?: string | null
          workspace_id?: string | null
        }
        Update: {
          backyard?: string | null
          basement_priority?: string | null
          bathrooms?: string | null
          bedrooms?: string | null
          completed_at?: string | null
          construction_status?: string | null
          created_at?: string | null
          id?: string
          is_complete?: boolean | null
          max_commute?: string | null
          max_condo_fees?: number | null
          neighborhood_vibe?: string | null
          notes?: string | null
          outdoor_space_priority?: string | null
          parking_priority?: string | null
          preferred_cities?: string[] | null
          price_max?: number | null
          price_min?: number | null
          property_types?: string[] | null
          school_proximity_importance?: string | null
          timeline?: string | null
          updated_at?: string | null
          user_id?: string
          walkability_importance?: string | null
          workspace_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "dream_home_preferences_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      evaluation_photos: {
        Row: {
          caption: string | null
          created_at: string | null
          display_order: number
          evaluation_id: string
          file_size: number
          height: number | null
          id: string
          mime_type: string
          section_id: string
          storage_path: string
          thumbnail_path: string
          width: number | null
        }
        Insert: {
          caption?: string | null
          created_at?: string | null
          display_order?: number
          evaluation_id: string
          file_size: number
          height?: number | null
          id?: string
          mime_type: string
          section_id: string
          storage_path: string
          thumbnail_path: string
          width?: number | null
        }
        Update: {
          caption?: string | null
          created_at?: string | null
          display_order?: number
          evaluation_id?: string
          file_size?: number
          height?: number | null
          id?: string
          mime_type?: string
          section_id?: string
          storage_path?: string
          thumbnail_path?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "evaluation_photos_evaluation_id_fkey"
            columns: ["evaluation_id"]
            isOneToOne: false
            referencedRelation: "home_evaluations"
            referencedColumns: ["id"]
          },
        ]
      }
      evaluation_voice_notes: {
        Row: {
          created_at: string | null
          duration: number
          evaluation_id: string
          file_size: number
          id: string
          section_id: string
          storage_path: string
          transcript: string | null
        }
        Insert: {
          created_at?: string | null
          duration: number
          evaluation_id: string
          file_size: number
          id?: string
          section_id: string
          storage_path: string
          transcript?: string | null
        }
        Update: {
          created_at?: string | null
          duration?: number
          evaluation_id?: string
          file_size?: number
          id?: string
          section_id?: string
          storage_path?: string
          transcript?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "evaluation_voice_notes_evaluation_id_fkey"
            columns: ["evaluation_id"]
            isOneToOne: false
            referencedRelation: "home_evaluations"
            referencedColumns: ["id"]
          },
        ]
      }
      guide_progress: {
        Row: {
          completed: boolean | null
          id: string
          lesson_id: string
          module_id: string
          notes: string | null
          updated_at: string | null
          user_id: string
          workspace_id: string | null
        }
        Insert: {
          completed?: boolean | null
          id?: string
          lesson_id: string
          module_id: string
          notes?: string | null
          updated_at?: string | null
          user_id: string
          workspace_id?: string | null
        }
        Update: {
          completed?: boolean | null
          id?: string
          lesson_id?: string
          module_id?: string
          notes?: string | null
          updated_at?: string | null
          user_id?: string
          workspace_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "guide_progress_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      home_evaluations: {
        Row: {
          completed_at: string | null
          completion_percentage: number | null
          created_at: string | null
          created_by: string | null
          evaluation_status: string | null
          home_id: string
          id: string
          item_notes: Json | null
          last_modified_by: string | null
          overall_rating: number | null
          ratings: Json | null
          section_notes: Json | null
          started_at: string | null
          updated_at: string | null
          user_id: string
          user_overall_rating: number | null
          workspace_id: string | null
        }
        Insert: {
          completed_at?: string | null
          completion_percentage?: number | null
          created_at?: string | null
          created_by?: string | null
          evaluation_status?: string | null
          home_id: string
          id?: string
          item_notes?: Json | null
          last_modified_by?: string | null
          overall_rating?: number | null
          ratings?: Json | null
          section_notes?: Json | null
          started_at?: string | null
          updated_at?: string | null
          user_id: string
          user_overall_rating?: number | null
          workspace_id?: string | null
        }
        Update: {
          completed_at?: string | null
          completion_percentage?: number | null
          created_at?: string | null
          created_by?: string | null
          evaluation_status?: string | null
          home_id?: string
          id?: string
          item_notes?: Json | null
          last_modified_by?: string | null
          overall_rating?: number | null
          ratings?: Json | null
          section_notes?: Json | null
          started_at?: string | null
          updated_at?: string | null
          user_id?: string
          user_overall_rating?: number | null
          workspace_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "home_evaluations_home_id_fkey"
            columns: ["home_id"]
            isOneToOne: false
            referencedRelation: "homes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "home_evaluations_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      home_inspections: {
        Row: {
          categories: Json | null
          created_at: string | null
          created_by: string | null
          home_id: string
          id: string
          last_modified_by: string | null
          overall_progress: Json | null
          updated_at: string | null
          user_id: string
          workspace_id: string | null
        }
        Insert: {
          categories?: Json | null
          created_at?: string | null
          created_by?: string | null
          home_id: string
          id?: string
          last_modified_by?: string | null
          overall_progress?: Json | null
          updated_at?: string | null
          user_id: string
          workspace_id?: string | null
        }
        Update: {
          categories?: Json | null
          created_at?: string | null
          created_by?: string | null
          home_id?: string
          id?: string
          last_modified_by?: string | null
          overall_progress?: Json | null
          updated_at?: string | null
          user_id?: string
          workspace_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "home_inspections_home_id_fkey"
            columns: ["home_id"]
            isOneToOne: false
            referencedRelation: "homes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "home_inspections_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      homes: {
        Row: {
          address: string
          bathrooms: number
          bedrooms: number
          compare_selected: boolean | null
          created_at: string | null
          created_by: string | null
          evaluation_status: string | null
          favorite: boolean | null
          id: string
          last_modified_by: string | null
          neighborhood: string | null
          offer_intent: string | null
          overall_rating: number | null
          price: number
          primary_photo: string | null
          property_taxes: number | null
          square_footage: number | null
          updated_at: string | null
          user_id: string
          workspace_id: string
          year_built: number | null
        }
        Insert: {
          address: string
          bathrooms: number
          bedrooms: number
          compare_selected?: boolean | null
          created_at?: string | null
          created_by?: string | null
          evaluation_status?: string | null
          favorite?: boolean | null
          id?: string
          last_modified_by?: string | null
          neighborhood?: string | null
          offer_intent?: string | null
          overall_rating?: number | null
          price: number
          primary_photo?: string | null
          property_taxes?: number | null
          square_footage?: number | null
          updated_at?: string | null
          user_id: string
          workspace_id: string
          year_built?: number | null
        }
        Update: {
          address?: string
          bathrooms?: number
          bedrooms?: number
          compare_selected?: boolean | null
          created_at?: string | null
          created_by?: string | null
          evaluation_status?: string | null
          favorite?: boolean | null
          id?: string
          last_modified_by?: string | null
          neighborhood?: string | null
          offer_intent?: string | null
          overall_rating?: number | null
          price?: number
          primary_photo?: string | null
          property_taxes?: number | null
          square_footage?: number | null
          updated_at?: string | null
          user_id?: string
          workspace_id?: string
          year_built?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "homes_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      mortgage_checklist_items: {
        Row: {
          created_at: string | null
          id: string
          items: Json
          progress: Json
          updated_at: string | null
          user_id: string
          workspace_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          items?: Json
          progress?: Json
          updated_at?: string | null
          user_id: string
          workspace_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          items?: Json
          progress?: Json
          updated_at?: string | null
          user_id?: string
          workspace_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mortgage_checklist_items_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      moving_todo_items: {
        Row: {
          created_at: string | null
          id: string
          items: Json
          progress: Json
          updated_at: string | null
          user_id: string
          workspace_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          items?: Json
          progress?: Json
          updated_at?: string | null
          user_id: string
          workspace_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          items?: Json
          progress?: Json
          updated_at?: string | null
          user_id?: string
          workspace_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "moving_todo_items_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      otp_rate_limits: {
        Row: {
          created_at: string
          id: string
          ip_address: string | null
          phone_hash: string
          request_type: string
        }
        Insert: {
          created_at?: string
          id?: string
          ip_address?: string | null
          phone_hash: string
          request_type: string
        }
        Update: {
          created_at?: string
          id?: string
          ip_address?: string | null
          phone_hash?: string
          request_type?: string
        }
        Relationships: []
      }
      self_assessment_responses: {
        Row: {
          answers: Json
          category_scores: Json | null
          completed_at: string | null
          created_at: string | null
          id: string
          score: number | null
          status: string
          updated_at: string | null
          user_id: string
          workspace_id: string | null
        }
        Insert: {
          answers?: Json
          category_scores?: Json | null
          completed_at?: string | null
          created_at?: string | null
          id?: string
          score?: number | null
          status?: string
          updated_at?: string | null
          user_id: string
          workspace_id?: string | null
        }
        Update: {
          answers?: Json
          category_scores?: Json | null
          completed_at?: string | null
          created_at?: string | null
          id?: string
          score?: number | null
          status?: string
          updated_at?: string | null
          user_id?: string
          workspace_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "self_assessment_responses_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      user_profiles: {
        Row: {
          created_at: string | null
          email: string
          first_name: string
          home_stage: string | null
          id: string
          last_name: string
          phone: string | null
          photo_url: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          email: string
          first_name?: string
          home_stage?: string | null
          id?: string
          last_name?: string
          phone?: string | null
          photo_url?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          email?: string
          first_name?: string
          home_stage?: string | null
          id?: string
          last_name?: string
          phone?: string | null
          photo_url?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      workspace_invitations: {
        Row: {
          created_at: string | null
          created_by: string
          expires_at: string
          id: string
          invitation_token: string
          used_at: string | null
          used_by: string | null
          workspace_id: string
        }
        Insert: {
          created_at?: string | null
          created_by: string
          expires_at?: string
          id?: string
          invitation_token?: string
          used_at?: string | null
          used_by?: string | null
          workspace_id: string
        }
        Update: {
          created_at?: string | null
          created_by?: string
          expires_at?: string
          id?: string
          invitation_token?: string
          used_at?: string | null
          used_by?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_invitations_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_members: {
        Row: {
          created_at: string | null
          id: string
          joined_at: string | null
          role: string
          user_id: string
          workspace_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          joined_at?: string | null
          role?: string
          user_id: string
          workspace_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          joined_at?: string | null
          role?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_members_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspaces: {
        Row: {
          created_at: string | null
          created_by: string | null
          id: string
          name: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          name?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      calculate_evaluation_completion: {
        Args: { ratings_json: Json }
        Returns: number
      }
      calculate_overall_rating: {
        Args: { ratings_json: Json }
        Returns: number
      }
      cleanup_otp_rate_limits: { Args: never; Returns: undefined }
      get_evaluation_summary: {
        Args: { p_home_id: string }
        Returns: {
          completion_percentage: number
          evaluation_id: string
          last_updated: string
          overall_rating: number
          photo_count: number
          status: string
          voice_note_count: number
        }[]
      }
      get_inspection_summary: {
        Args: { p_home_id: string }
        Returns: {
          fix_count: number
          good_count: number
          inspection_id: string
          last_updated: string
          overall_progress: number
          replace_count: number
          total_items: number
        }[]
      }
      get_user_email: { Args: { p_user_id: string }; Returns: string }
      is_workspace_owner: {
        Args: { p_user_id: string; p_workspace_id: string }
        Returns: boolean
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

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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      daily_activities: {
        Row: {
          activity_date: string
          category: string
          created_at: string
          description: string
          duration_minutes: number
          end_time: string
          id: string
          idea_id: string | null
          is_planned: boolean
          observations: string
          project_id: string | null
          start_time: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          activity_date?: string
          category?: string
          created_at?: string
          description?: string
          duration_minutes?: number
          end_time?: string
          id?: string
          idea_id?: string | null
          is_planned?: boolean
          observations?: string
          project_id?: string | null
          start_time?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          activity_date?: string
          category?: string
          created_at?: string
          description?: string
          duration_minutes?: number
          end_time?: string
          id?: string
          idea_id?: string | null
          is_planned?: boolean
          observations?: string
          project_id?: string | null
          start_time?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_activities_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      external_projects: {
        Row: {
          created_at: string
          description: string
          id: string
          title: string
          url: string
          user_id: string
        }
        Insert: {
          created_at?: string
          description?: string
          id?: string
          title: string
          url?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          title?: string
          url?: string
          user_id?: string
        }
        Relationships: []
      }
      ideas: {
        Row: {
          attachments: Json
          created_at: string
          description: string
          id: string
          importance: string
          observation: string
          title: string
          user_id: string
        }
        Insert: {
          attachments?: Json
          created_at?: string
          description?: string
          id?: string
          importance?: string
          observation?: string
          title: string
          user_id: string
        }
        Update: {
          attachments?: Json
          created_at?: string
          description?: string
          id?: string
          importance?: string
          observation?: string
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      note_connections: {
        Row: {
          created_at: string
          id: string
          source_note_id: string
          target_note_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          source_note_id: string
          target_note_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          source_note_id?: string
          target_note_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "note_connections_source_note_id_fkey"
            columns: ["source_note_id"]
            isOneToOne: false
            referencedRelation: "notes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "note_connections_target_note_id_fkey"
            columns: ["target_note_id"]
            isOneToOne: false
            referencedRelation: "notes"
            referencedColumns: ["id"]
          },
        ]
      }
      note_folders: {
        Row: {
          created_at: string
          id: string
          name: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      notes: {
        Row: {
          content: string
          created_at: string
          emoji_tag: string
          folder_id: string | null
          font_color: string
          font_size: number
          height: number
          id: string
          linked_id: string | null
          linked_type: string | null
          links: Json
          position_x: number
          position_y: number
          theme: string
          title: string
          updated_at: string
          user_id: string
          width: number
        }
        Insert: {
          content?: string
          created_at?: string
          emoji_tag?: string
          folder_id?: string | null
          font_color?: string
          font_size?: number
          height?: number
          id?: string
          linked_id?: string | null
          linked_type?: string | null
          links?: Json
          position_x?: number
          position_y?: number
          theme?: string
          title?: string
          updated_at?: string
          user_id: string
          width?: number
        }
        Update: {
          content?: string
          created_at?: string
          emoji_tag?: string
          folder_id?: string | null
          font_color?: string
          font_size?: number
          height?: number
          id?: string
          linked_id?: string | null
          linked_type?: string | null
          links?: Json
          position_x?: number
          position_y?: number
          theme?: string
          title?: string
          updated_at?: string
          user_id?: string
          width?: number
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
      projects: {
        Row: {
          activities: Json
          created_at: string
          description: string
          end_date: string | null
          final_remarks: string
          financial: Json
          has_participants: boolean
          id: string
          infrastructure: Json
          name: string
          observations: string
          participants: Json
          pause_reason: string
          priority: string
          progress: number
          project_attachments: Json
          return_frequency: string
          return_timeline: string
          start_date: string | null
          status: string
          study_attachments: Json
          type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          activities?: Json
          created_at?: string
          description?: string
          end_date?: string | null
          final_remarks?: string
          financial?: Json
          has_participants?: boolean
          id?: string
          infrastructure?: Json
          name: string
          observations?: string
          participants?: Json
          pause_reason?: string
          priority?: string
          progress?: number
          project_attachments?: Json
          return_frequency?: string
          return_timeline?: string
          start_date?: string | null
          status?: string
          study_attachments?: Json
          type?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          activities?: Json
          created_at?: string
          description?: string
          end_date?: string | null
          final_remarks?: string
          financial?: Json
          has_participants?: boolean
          id?: string
          infrastructure?: Json
          name?: string
          observations?: string
          participants?: Json
          pause_reason?: string
          priority?: string
          progress?: number
          project_attachments?: Json
          return_frequency?: string
          return_timeline?: string
          start_date?: string | null
          status?: string
          study_attachments?: Json
          type?: string
          updated_at?: string
          user_id?: string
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

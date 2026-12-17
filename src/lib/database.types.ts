// Fichier généré à partir du schéma Supabase (ne pas modifier à la main).
// Regénérer : npx supabase gen types typescript --project-id <id> > src/lib/database.types.ts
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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      conversations: {
        Row: {
          created_at: string
          id: string
          last_message_at: string
          recruiter_id: string
          student_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          last_message_at?: string
          recruiter_id: string
          student_id: string
        }
        Update: {
          created_at?: string
          id?: string
          last_message_at?: string
          recruiter_id?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_recruiter_id_fkey"
            columns: ["recruiter_id"]
            isOneToOne: false
            referencedRelation: "recruiters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      favorites: {
        Row: {
          created_at: string
          student_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          student_id: string
          user_id?: string
        }
        Update: {
          created_at?: string
          student_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          body: string
          conversation_id: string
          created_at: string
          id: string
          read_at: string | null
          sender_id: string
        }
        Insert: {
          body: string
          conversation_id: string
          created_at?: string
          id?: string
          read_at?: string | null
          sender_id?: string
        }
        Update: {
          body?: string
          conversation_id?: string
          created_at?: string
          id?: string
          read_at?: string | null
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      recruiters: {
        Row: {
          avatar_url: string | null
          bio: string | null
          company: string
          created_at: string
          email: string
          first_name: string
          id: string
          last_name: string
          linkedin_url: string | null
          phone: string | null
          presentation: string | null
          updated_at: string
          website_url: string | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          company: string
          created_at?: string
          email: string
          first_name: string
          id: string
          last_name: string
          linkedin_url?: string | null
          phone?: string | null
          presentation?: string | null
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          company?: string
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          last_name?: string
          linkedin_url?: string | null
          phone?: string | null
          presentation?: string | null
          updated_at?: string
          website_url?: string | null
        }
        Relationships: []
      }
      skills: {
        Row: {
          id: string
          name: string
        }
        Insert: {
          id?: string
          name: string
        }
        Update: {
          id?: string
          name?: string
        }
        Relationships: []
      }
      specialties: {
        Row: {
          color: string
          id: string
          name: string
          position: number
          short_name: string
          slug: string
        }
        Insert: {
          color: string
          id?: string
          name: string
          position?: number
          short_name: string
          slug: string
        }
        Update: {
          color?: string
          id?: string
          name?: string
          position?: number
          short_name?: string
          slug?: string
        }
        Relationships: []
      }
      student_experiences: {
        Row: {
          company: string
          company_url: string | null
          created_at: string
          description: string | null
          end_date: string | null
          id: string
          job_title: string
          location: string | null
          start_date: string | null
          student_id: string
        }
        Insert: {
          company: string
          company_url?: string | null
          created_at?: string
          description?: string | null
          end_date?: string | null
          id?: string
          job_title: string
          location?: string | null
          start_date?: string | null
          student_id: string
        }
        Update: {
          company?: string
          company_url?: string | null
          created_at?: string
          description?: string | null
          end_date?: string | null
          id?: string
          job_title?: string
          location?: string | null
          start_date?: string | null
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_experiences_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      student_gallery_images: {
        Row: {
          caption: string | null
          created_at: string
          id: string
          image_url: string
          position: number
          student_id: string
        }
        Insert: {
          caption?: string | null
          created_at?: string
          id?: string
          image_url: string
          position?: number
          student_id: string
        }
        Update: {
          caption?: string | null
          created_at?: string
          id?: string
          image_url?: string
          position?: number
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_gallery_images_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      student_projects: {
        Row: {
          cover_url: string | null
          created_at: string
          description: string | null
          id: string
          position: number
          project_url: string | null
          repo_url: string | null
          student_id: string
          title: string
        }
        Insert: {
          cover_url?: string | null
          created_at?: string
          description?: string | null
          id?: string
          position?: number
          project_url?: string | null
          repo_url?: string | null
          student_id: string
          title: string
        }
        Update: {
          cover_url?: string | null
          created_at?: string
          description?: string | null
          id?: string
          position?: number
          project_url?: string | null
          repo_url?: string | null
          student_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_projects_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      student_skills: {
        Row: {
          level: number | null
          skill_id: string
          student_id: string
        }
        Insert: {
          level?: number | null
          skill_id: string
          student_id: string
        }
        Update: {
          level?: number | null
          skill_id?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_skills_skill_id_fkey"
            columns: ["skill_id"]
            isOneToOne: false
            referencedRelation: "skills"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_skills_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      student_specialties: {
        Row: {
          specialty_id: string
          student_id: string
        }
        Insert: {
          specialty_id: string
          student_id: string
        }
        Update: {
          specialty_id?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_specialties_specialty_id_fkey"
            columns: ["specialty_id"]
            isOneToOne: false
            referencedRelation: "specialties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_specialties_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      students: {
        Row: {
          avatar_url: string | null
          banner_url: string | null
          bio: string | null
          city: string | null
          contract_types: string[]
          created_at: string
          cv_name: string | null
          cv_url: string | null
          email: string
          first_name: string
          github_url: string | null
          id: string
          internship_months: number | null
          is_demo: boolean
          last_name: string
          linkedin_url: string | null
          phone: string | null
          portfolio_url: string | null
          remote_ok: boolean
          specialty_id: string | null
          study_year: number | null
          tagline: string | null
          updated_at: string
          website_url: string | null
        }
        Insert: {
          avatar_url?: string | null
          banner_url?: string | null
          bio?: string | null
          city?: string | null
          contract_types?: string[]
          created_at?: string
          cv_name?: string | null
          cv_url?: string | null
          email: string
          first_name: string
          github_url?: string | null
          id: string
          internship_months?: number | null
          is_demo?: boolean
          last_name: string
          linkedin_url?: string | null
          phone?: string | null
          portfolio_url?: string | null
          remote_ok?: boolean
          specialty_id?: string | null
          study_year?: number | null
          tagline?: string | null
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          avatar_url?: string | null
          banner_url?: string | null
          bio?: string | null
          city?: string | null
          contract_types?: string[]
          created_at?: string
          cv_name?: string | null
          cv_url?: string | null
          email?: string
          first_name?: string
          github_url?: string | null
          id?: string
          internship_months?: number | null
          is_demo?: boolean
          last_name?: string
          linkedin_url?: string | null
          phone?: string | null
          portfolio_url?: string | null
          remote_ok?: boolean
          specialty_id?: string | null
          study_year?: number | null
          tagline?: string | null
          updated_at?: string
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "students_specialty_id_fkey"
            columns: ["specialty_id"]
            isOneToOne: false
            referencedRelation: "specialties"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_school_email: { Args: { p_email: string }; Returns: boolean }
      mark_conversation_read: {
        Args: { p_conversation_id: string }
        Returns: undefined
      }
      my_conversations: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          last_body: string | null
          last_message_at: string
          last_sender_id: string | null
          other_avatar_url: string | null
          other_first_name: string | null
          other_id: string | null
          other_last_name: string | null
          other_subtitle: string | null
          unread_count: number
        }[]
      }
      set_my_skills: { Args: { p_names: string[] }; Returns: undefined }
      start_conversation: { Args: { p_student_id: string }; Returns: string }
      student_contact: {
        Args: { p_student_id: string }
        Returns: {
          email: string
          phone: string | null
        }[]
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

type DefaultSchema = Database["public"]

export type Tables<T extends keyof DefaultSchema["Tables"]> = DefaultSchema["Tables"][T]["Row"]
export type TablesInsert<T extends keyof DefaultSchema["Tables"]> =
  DefaultSchema["Tables"][T]["Insert"]
export type TablesUpdate<T extends keyof DefaultSchema["Tables"]> =
  DefaultSchema["Tables"][T]["Update"]

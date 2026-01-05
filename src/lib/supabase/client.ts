// lib/supabase/client.ts
import { createClient } from "@supabase/supabase-js";

// Client for browser/frontend use
// export const supabaseClient = createClient(
//   process.env.NEXT_PUBLIC_SUPABASE_URL!,
//   process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
// );

// Server client for API routes with service role key
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ROLE_KEY!
);

export type Database = {
  public: {
    Tables: {
      user_profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          role: "client" | "therapist" | "admin";
          birthdate: string;
          twofa_enabled: boolean;
          created_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["user_profiles"]["Row"],
          "created_at"
        >;
        Update: Partial<
          Database["public"]["Tables"]["user_profiles"]["Insert"]
        >;
      };
      parent_consents: {
        Row: {
          id: string;
          user_id: string;
          email: string;
          phone_number?: string;
          method: "email" | "sms";
          consent_given: boolean;
          consent_token: string;
          created_at: string;
          approved_at?: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["parent_consents"]["Row"],
          "id" | "created_at"
        >;
        Update: Partial<
          Database["public"]["Tables"]["parent_consents"]["Insert"]
        >;
      };
      twofa_codes: {
        Row: {
          id: string;
          user_id: string;
          code: string;
          expires_at: string;
          created_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["twofa_codes"]["Row"],
          "id" | "created_at"
        >;
        Update: Partial<Database["public"]["Tables"]["twofa_codes"]["Insert"]>;
      };
      journal_analyses: {
        Row: {
          id: string;
          user_id: string | null;
          journal_text: string;
          tone_analysis: Record<string, number>;
          mood_tags: string[];
          ai_reflection: string;
          created_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["journal_analyses"]["Row"],
          "id" | "created_at"
        >;
        Update: Partial<
          Database["public"]["Tables"]["journal_analyses"]["Insert"]
        >;
      };
    };
  };
};

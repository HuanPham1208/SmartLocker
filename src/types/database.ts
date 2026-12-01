export type Database = {
  public: {
    Tables: {
      account: {
        Row: { account_id: number; role_id: number; auth_user_id: string | null; username: string; email: string; password_hash: string | null; phone: string | null; account_status: string; email_verified: boolean; last_login_at: string | null; created_at: string; updated_at: string };
        Insert: { account_id?: number; role_id: number; auth_user_id?: string | null; username: string; email: string; password_hash?: string | null; phone?: string | null; account_status?: string; email_verified?: boolean; last_login_at?: string | null; created_at?: string; updated_at?: string };
        Update: Partial<Database["public"]["Tables"]["account"]["Insert"]>;
        Relationships: [{ foreignKeyName: "account_role_id_fkey"; columns: ["role_id"]; isOneToOne: false; referencedRelation: "role"; referencedColumns: ["role_id"] }];
      };
      role: {
        Row: { role_id: number; role_name: string; description: string | null; created_at: string };
        Insert: { role_id?: number; role_name: string; description?: string | null; created_at?: string };
        Update: Partial<Database["public"]["Tables"]["role"]["Insert"]>;
        Relationships: [];
      };
      user_profile: {
        Row: { profile_id: number; account_id: number; full_name: string; date_of_birth: string | null; gender: string | null; avatar_url: string | null; address: string | null; created_at: string; updated_at: string };
        Insert: { profile_id?: number; account_id: number; full_name: string; date_of_birth?: string | null; gender?: string | null; avatar_url?: string | null; address?: string | null; created_at?: string; updated_at?: string };
        Update: Partial<Database["public"]["Tables"]["user_profile"]["Insert"]>;
        Relationships: [{ foreignKeyName: "user_profile_account_id_fkey"; columns: ["account_id"]; isOneToOne: true; referencedRelation: "account"; referencedColumns: ["account_id"] }];
      };
    };
    Views: Record<string, never>;
    Functions: { claim_verified_legacy_account: { Args: Record<string, never>; Returns: number } };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

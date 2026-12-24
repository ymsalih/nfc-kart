
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "bank_accounts": {
                  Row: {
                    "bank_name": string | null,"created_at": string,"created_by": string | null,"holder_name": string,"iban": string,"id": string,"profile_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "bank_name"?: string | null,"created_at"?: string,"created_by"?: string | null,"holder_name": string,"iban": string,"id"?: string,"profile_id": string
                  }
                  Update: {
                    "bank_name"?: string | null,"created_at"?: string,"created_by"?: string | null,"holder_name"?: string,"iban"?: string,"id"?: string,"profile_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "bank_accounts_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"cards": {
                  Row: {
                    "batch": string | null,"code": string,"created_at": string,"id": string,"note": string | null,"profile_id": string | null,"status": string,"written_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "batch"?: string | null,"code": string,"created_at"?: string,"id"?: string,"note"?: string | null,"profile_id"?: string | null,"status"?: string,"written_at"?: string | null
                  }
                  Update: {
                    "batch"?: string | null,"code"?: string,"created_at"?: string,"id"?: string,"note"?: string | null,"profile_id"?: string | null,"status"?: string,"written_at"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "cards_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"cv_files": {
                  Row: {
                    "content": string,"profile_id": string,"uploaded_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "content": string,"profile_id": string,"uploaded_at"?: string
                  }
                  Update: {
                    "content"?: string,"profile_id"?: string,"uploaded_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "cv_files_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: true
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"leads": {
                  Row: {
                    "created_at": string,"id": string,"name": string,"note": string | null,"notice_version": string,"phone": string,"profile_id": string,"status": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"name": string,"note"?: string | null,"notice_version": string,"phone": string,"profile_id": string,"status"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"name"?: string,"note"?: string | null,"notice_version"?: string,"phone"?: string,"profile_id"?: string,"status"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "leads_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"organizations": {
                  Row: {
                    "address": string | null,"created_at": string,"id": string,"maps_url": string | null,"name": string,"phone": string | null,"website": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "address"?: string | null,"created_at"?: string,"id"?: string,"maps_url"?: string | null,"name": string,"phone"?: string | null,"website"?: string | null
                  }
                  Update: {
                    "address"?: string | null,"created_at"?: string,"id"?: string,"maps_url"?: string | null,"name"?: string,"phone"?: string | null,"website"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"profile_blocks": {
                  Row: {
                    "data": NonNullable<Json>,"flagged_terms": (string)[],"id": string,"is_visible": boolean,"position": number,"profile_id": string,"schema_version": number,"type": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "data"?: NonNullable<Json>,"flagged_terms"?: (string)[],"id"?: string,"is_visible"?: boolean,"position"?: number,"profile_id": string,"schema_version"?: number,"type": string,"updated_at"?: string
                  }
                  Update: {
                    "data"?: NonNullable<Json>,"flagged_terms"?: (string)[],"id"?: string,"is_visible"?: boolean,"position"?: number,"profile_id"?: string,"schema_version"?: number,"type"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "profile_blocks_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"profile_photos": {
                  Row: {
                    "content": string,"profile_id": string,"uploaded_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "content": string,"profile_id": string,"uploaded_at"?: string
                  }
                  Update: {
                    "content"?: string,"profile_id"?: string,"uploaded_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "profile_photos_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: true
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "company": string | null,"created_at": string,"email": string | null,"full_name": string,"iban_locked_at": string | null,"id": string,"is_published": boolean,"organization_id": string | null,"owner_id": string | null,"palette": string,"phone": string | null,"sector": string,"slug": string,"title": string | null,"updated_at": string,"whatsapp": string | null,"whatsapp_message": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "company"?: string | null,"created_at"?: string,"email"?: string | null,"full_name": string,"iban_locked_at"?: string | null,"id"?: string,"is_published"?: boolean,"organization_id"?: string | null,"owner_id"?: string | null,"palette": string,"phone"?: string | null,"sector": string,"slug": string,"title"?: string | null,"updated_at"?: string,"whatsapp"?: string | null,"whatsapp_message"?: string | null
                  }
                  Update: {
                    "company"?: string | null,"created_at"?: string,"email"?: string | null,"full_name"?: string,"iban_locked_at"?: string | null,"id"?: string,"is_published"?: boolean,"organization_id"?: string | null,"owner_id"?: string | null,"palette"?: string,"phone"?: string | null,"sector"?: string,"slug"?: string,"title"?: string | null,"updated_at"?: string,"whatsapp"?: string | null,"whatsapp_message"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "profiles_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"rate_limits": {
                  Row: {
                    "expires_at": string,"hits": number,"key": string
                  }
                  ComputedFields: never
                  Insert: {
                    "expires_at": string,"hits": number,"key": string
                  }
                  Update: {
                    "expires_at"?: string,"hits"?: number,"key"?: string
                  }
                  Relationships: [
                    
                  ]
                },"scans": {
                  Row: {
                    "card_id": string,"created_at": string,"device": string,"id": number,"profile_id": string,"source": string,"visitor_hash": string
                  }
                  ComputedFields: never
                  Insert: {
                    "card_id": string,"created_at"?: string,"device": string,"id"?: never,"profile_id": string,"source": string,"visitor_hash": string
                  }
                  Update: {
                    "card_id"?: string,"created_at"?: string,"device"?: string,"id"?: never,"profile_id"?: string,"source"?: string,"visitor_hash"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "scans_card_id_fkey"
      columns: ["card_id"]
isOneToOne: false
      referencedRelation: "cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "scans_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"slug_history": {
                  Row: {
                    "profile_id": string,"slug": string
                  }
                  ComputedFields: never
                  Insert: {
                    "profile_id": string,"slug": string
                  }
                  Update: {
                    "profile_id"?: string,"slug"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "slug_history_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "consume_rate_limit":
{ Args: { "p_key": string,"p_limit": number,"p_window_seconds": number }; Returns: boolean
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

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            
          }
        }
} as const

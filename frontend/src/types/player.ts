export interface PlayerCreatePayload {
  full_name: string;
  phone?: string;
  email?: string;
  school?: string;
  grade?: string;
  consent_marketing: boolean;
}

export interface Player {
  id: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  school: string | null;
  grade: string | null;
  consent_marketing: boolean;
  created_at: string;
}

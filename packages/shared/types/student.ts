export type Board = 'CBSE' | 'ICSE' | 'SSC' | 'GSEB' | 'OTHER';

export interface Student {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone: string;
  date_of_birth: string | null;
  parent_name: string | null;
  parent_phone: string | null;
  address: string | null;
  school_name: string | null;
  board: Board | null;
  medium: string | null;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

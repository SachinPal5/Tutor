export interface Class {
  id: string;
  name: string;
  description: string | null;
  subject: string;
  grade_level: string | null;
  schedule: string | null;
  max_students: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

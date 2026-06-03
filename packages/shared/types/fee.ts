export type FeeStatus = 'pending' | 'partial' | 'paid' | 'overdue' | 'waived';
export type FeeType = 'tuition' | 'admission' | 'exam' | 'material' | 'other';

export interface Fee {
  id: string;
  student_id: string;
  class_id: string | null;
  fee_type: FeeType;
  amount: number;
  amount_paid: number;
  due_date: string;
  status: FeeStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

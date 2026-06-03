export interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'admin' | 'teacher' | 'student';
  avatar_url?: string;
  is_active: boolean;
  created_at: string;
}

export interface Teacher {
  id: string;
  user_id: string;
  subject: string;
  qualification?: string;
  joining_date?: string;
  salary?: number;
  is_active: boolean;
  full_name?: string;
  email?: string;
  phone?: string;
  avatar_url?: string;
}

export interface Student {
  id: string;
  user_id: string;
  roll_number?: string;
  date_of_birth?: string;
  parent_name?: string;
  parent_phone?: string;
  address?: string;
  school_name?: string;
  board?: 'CBSE' | 'ICSE' | 'SSC' | 'GSEB' | 'OTHER';
  medium?: string;
  is_active: boolean;
  full_name?: string;
  email?: string;
  phone?: string;
  avatar_url?: string;
}

export interface Class {
  id: string;
  name: string;
  grade?: string;
  section?: string;
  academic_year?: string;
  description?: string;
  max_students?: number;
  medium?: 'English' | 'Hindi' | 'Gujarati' | 'Other';
  is_active: boolean;
  student_count?: number;
  teacher_count?: number;
  created_at: string;
}

export interface Course {
  id: string;
  title: string;
  description?: string;
  subject?: string;
  price?: number;
  is_published: boolean;
  created_at: string;
}

export interface Admission {
  id: string;
  student_name: string;
  email: string;
  phone?: string;
  class_applying?: string;
  notes?: string;
  status: 'pending' | 'approved' | 'rejected' | 'waitlisted';
  admin_notes?: string;
  reviewed_at?: string;
  created_at: string;
}

export interface Fee {
  id: string;
  student_id: string;
  class_id?: string;
  fee_type: string;
  amount: number;
  due_date: string;
  status: 'pending' | 'partial' | 'paid' | 'overdue';
  description?: string;
  student_name?: string;
}

export interface Payment {
  id: string;
  student_id: string;
  amount: number;
  payment_method: 'cash' | 'upi' | 'bank_transfer' | 'cheque' | 'other';
  reference_number?: string;
  notes?: string;
  received_by?: string;
  created_at: string;
  student_name?: string;
}

export interface Material {
  id: string;
  title: string;
  description?: string;
  class_id?: string;
  course_id?: string;
  file_url?: string;
  file_name?: string;
  is_public: boolean;
  uploaded_by?: string;
  created_at: string;
}

export interface Lecture {
  id: string;
  title: string;
  description?: string;
  class_id?: string;
  course_id?: string;
  video_url?: string;
  duration_minutes?: number;
  is_free: boolean;
  uploaded_by?: string;
  created_at: string;
}

export interface AttendanceRecord {
  student_id: string;
  student_name?: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  date: string;
  class_id: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface TeacherSalary {
  id: string;
  teacher_id: string;
  teacher_name?: string;
  month: number;
  year: number;
  base_salary: number;
  bonus: number;
  deductions: number;
  net_salary: number;
  status: 'pending' | 'paid';
  paid_date?: string;
  notes?: string;
  created_at: string;
}

export interface TeacherAttendance {
  id: string;
  teacher_id: string;
  teacher_name?: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'half_day';
  notes?: string;
  created_at: string;
}

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  class_interest?: string;
  subject_interest?: string;
  message?: string;
  source: string;
  status: 'new' | 'contacted' | 'enrolled' | 'closed';
  admin_notes?: string;
  created_at: string;
}

export interface Subject {
  id: string;
  class_id: string;
  class_name?: string;
  name: string;
  subject_code?: string;
  order_index: number;
  is_active: boolean;
  chapter_count?: number;
  created_at: string;
  chapters?: Chapter[];
}

export interface Chapter {
  id: string;
  subject_id: string;
  subject_name?: string;
  class_name?: string;
  name: string;
  order_index: number;
  description?: string;
  material_count?: number;
  lecture_count?: number;
  link_count?: number;
  created_at: string;
}

export interface ResourceLink {
  id: string;
  class_id?: string;
  subject_id?: string;
  chapter_id?: string;
  title: string;
  url: string;
  platform: 'youtube' | 'instagram' | 'telegram' | 'whatsapp' | 'other';
  description?: string;
  is_free: boolean;
  uploaded_by_name?: string;
  order_index: number;
  created_at: string;
}

export interface ChapterContent {
  materials: Material[];
  lectures: Lecture[];
  links: ResourceLink[];
}

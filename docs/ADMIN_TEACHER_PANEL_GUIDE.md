# Admin & Teacher Panel — Complete Guide

> This file covers everything an admin or teacher can do after login:
> manage students class-wise, add fees, mark attendance, create courses,
> manage classes, and store school names. Every section shows the
> database column, the backend API, and the frontend page.

---

## What Was Missing — Added in This File

The previous files did not cover:
- `school_name` field on student profiles
- Complete class-wise student management flow
- Step-by-step fee creation and payment recording
- Attendance marking UI and backend flow
- Course and class creation by admin
- How admin sees everything vs teacher sees only their classes

---

## Part 1 — Updated Student Schema (Add school_name)

Open `supabase/migrations/003_create_students.sql` and add `school_name`.

Run this in Supabase SQL Editor to add the column to your existing table:

```sql
-- Migration 018: add school_name to students
-- Run this if you already ran migration 003

ALTER TABLE public.students
  ADD COLUMN IF NOT EXISTS school_name TEXT CHECK (char_length(school_name) <= 200);

-- Also add board and medium — useful for tuition context
ALTER TABLE public.students
  ADD COLUMN IF NOT EXISTS board TEXT CHECK (board IN ('CBSE', 'ICSE', 'SSC', 'GSEB', 'OTHER'));

ALTER TABLE public.students
  ADD COLUMN IF NOT EXISTS medium TEXT CHECK (medium IN ('English', 'Hindi', 'Gujarati', 'Other'));

COMMENT ON COLUMN public.students.school_name IS 'The school where the student studies (not this tuition)';
COMMENT ON COLUMN public.students.board IS 'Education board the student belongs to';
```

**Why school_name matters:**
- You run a tuition center. Students come from different schools.
- Knowing which school (and which board — CBSE, SSC, GSEB) helps you organize content.
- Example: Class 10 CBSE students need different material than Class 10 SSC students.

---

## Part 2 — Complete Data Model for Admin Panel

Here is everything the admin manages, in one place:

```
Admin owns and manages:
│
├── Students
│   ├── Personal: name, email, phone, DOB, address
│   ├── Academic: school_name, board, medium, roll_number
│   ├── Parent: parent_name, parent_phone
│   └── Status: active / inactive
│
├── Teachers
│   ├── Personal: name, email, phone
│   ├── Professional: subject, qualification, joining_date, salary
│   └── Status: active / inactive
│
├── Classes (Batches)
│   ├── name, grade, section, academic_year
│   ├── Students enrolled in this class
│   └── Teachers assigned to this class
│
├── Courses (Online Products)
│   ├── title, description, price, thumbnail
│   └── Lectures inside the course
│
├── Attendance
│   ├── Per class, per date
│   └── Marked by teacher or admin
│
├── Fees
│   ├── Fee assigned to a student
│   ├── Amount, due date, type
│   └── Status: pending / paid / overdue / waived
│
└── Payments
    ├── Linked to a fee
    ├── Amount, date, method
    └── Transaction ID (for online payments)
```

Teacher manages (only for their assigned classes):
```
Teacher owns:
├── View students in their assigned classes only
├── Mark attendance for their classes
├── Upload materials to their classes
└── Upload lectures to their classes
```

---

## Part 3 — Backend API — All Admin & Teacher Endpoints

### 3.1 — Student Management APIs

```
POST   /api/v1/students
  Who: Admin only
  Body: {
    full_name, email, phone, date_of_birth,
    school_name, board, medium,
    parent_name, parent_phone, address,
    class_id (optional — enroll on creation)
  }
  What happens:
    1. Creates a Supabase Auth user (email + temp password)
    2. The trigger creates a users row with role = 'student'
    3. Creates a students row linked to that users row
    4. If class_id given, creates a class_enrollments row
    5. Sends a welcome email with login credentials (via Resend)

GET    /api/v1/students
  Who: Admin
  Query: ?class_id= &page= &limit= &search= &is_active=
  Returns: paginated list of students with their class, school, attendance %

GET    /api/v1/students/:id
  Who: Admin, Teacher (only if student is in their class)
  Returns: full student profile + enrolled classes + fee status + attendance summary

PUT    /api/v1/students/:id
  Who: Admin only
  Body: any updatable field (school_name, board, parent info, address, etc.)

DELETE /api/v1/students/:id
  Who: Admin only
  What: Sets is_active = false (soft delete — data is kept)

GET    /api/v1/students/:id/classes
  Who: Admin, Teacher
  Returns: all classes this student is enrolled in

GET    /api/v1/students/:id/attendance-summary
  Who: Admin, Teacher
  Returns: attendance count per class, percentage, last 30 days

GET    /api/v1/students/:id/fee-summary
  Who: Admin
  Returns: total fees, paid amount, pending amount, overdue fees
```

---

### 3.2 — Class Management APIs

```
POST   /api/v1/classes
  Who: Admin only
  Body: { name, grade, section, academic_year, description, max_students }
  Example body: {
    "name": "Class 10 – Batch A",
    "grade": "10",
    "section": "A",
    "academic_year": "2024-2025"
  }

GET    /api/v1/classes
  Who: Admin (all classes), Teacher (only assigned classes)
  Returns: list of classes with student count and teacher count

GET    /api/v1/classes/:id
  Who: Admin, Teacher
  Returns: class details + enrolled students list + assigned teachers

POST   /api/v1/classes/:id/enroll
  Who: Admin only
  Body: { student_id }
  What: Creates a class_enrollments row

DELETE /api/v1/classes/:id/enroll/:studentId
  Who: Admin only
  What: Sets class_enrollments.is_active = false (removes from class)

POST   /api/v1/classes/:id/assign-teacher
  Who: Admin only
  Body: { teacher_id }
  What: Creates a teacher_assignments row

DELETE /api/v1/classes/:id/assign-teacher/:teacherId
  Who: Admin only
  What: Deletes the teacher_assignments row

GET    /api/v1/classes/:id/students
  Who: Admin, Teacher (if assigned to this class)
  Query: ?page= &limit= &search=
  Returns: paginated student list for this class

GET    /api/v1/classes/:id/teachers
  Who: Admin
  Returns: all teachers assigned to this class
```

---

### 3.3 — Attendance APIs

```
POST   /api/v1/attendance/mark
  Who: Admin, Teacher (teacher only for their assigned classes)
  Body: {
    class_id: "uuid",
    date: "2024-05-15",
    records: [
      { student_id: "uuid", status: "present" },
      { student_id: "uuid", status: "absent" },
      { student_id: "uuid", status: "late", notes: "arrived 15 min late" }
    ]
  }
  What:
    Loops through records array
    For each student, upserts into attendance table
    (updates if already marked for that day, inserts if not)

GET    /api/v1/attendance
  Who: Admin, Teacher
  Query: ?class_id= &date= &month= &year=
  Returns: attendance records for that class and date/month

GET    /api/v1/attendance/student/:studentId
  Who: Admin, Teacher, Student (student can only see their own)
  Query: ?class_id= &month= &year=
  Returns: daily attendance status for that student

GET    /api/v1/attendance/report/:classId
  Who: Admin, Teacher
  Query: ?month= &year=
  Returns: summary table — each student's count and percentage for the month

POST   /api/v1/attendance/mark-single
  Who: Admin, Teacher
  Body: { student_id, class_id, date, status, notes }
  Use: when correcting a single student's attendance
```

---

### 3.4 — Fee Management APIs

```
POST   /api/v1/fees
  Who: Admin only
  Body: {
    student_id: "uuid",
    class_id: "uuid" (optional),
    amount: 2500,
    due_date: "2024-06-01",
    fee_type: "tuition",
    description: "June 2024 Tuition Fee"
  }

GET    /api/v1/fees
  Who: Admin
  Query: ?student_id= &status= &month= &class_id=
  Returns: list of fees with student name

GET    /api/v1/fees/pending
  Who: Admin
  Returns: all pending and overdue fees across all students
           sorted by due_date ascending (most urgent first)

GET    /api/v1/fees/student/:studentId
  Who: Admin
  Returns: all fees for this student with payment history

PUT    /api/v1/fees/:id
  Who: Admin only
  Body: { status, amount, due_date, description }
  Use: to edit a fee or manually mark as waived

POST   /api/v1/fees/bulk-create
  Who: Admin only
  Body: {
    class_id: "uuid",
    amount: 2500,
    due_date: "2024-06-01",
    fee_type: "tuition",
    description: "June 2024 Tuition Fee"
  }
  What:
    Fetches all active students enrolled in class_id
    Creates one fee record for each student
    Returns count of fees created
  Use: create monthly fee for entire class in one click
```

---

### 3.5 — Payment Recording APIs

```
POST   /api/v1/payments
  Who: Admin only
  Body: {
    student_id: "uuid",
    fee_id: "uuid",
    amount: 2500,
    payment_method: "cash",
    payment_date: "2024-05-20",
    notes: "Paid in full"
  }
  What:
    Creates a payments row
    Creates a fee_payments row linking the fee and payment
    If amount covers the full fee, updates fees.status = 'paid'
    If partial, updates fees.status = 'partial'
    Logs to audit_log

GET    /api/v1/payments
  Who: Admin
  Query: ?student_id= &month= &year= &method=
  Returns: payment history with student names and fee details

GET    /api/v1/payments/receipt/:paymentId
  Who: Admin
  Returns: payment details formatted for a receipt printout
```

---

### 3.6 — Course Management APIs

```
POST   /api/v1/courses
  Who: Admin only
  Body: { title, description, price, is_free, thumbnail_url }

PUT    /api/v1/courses/:id
  Who: Admin only
  Body: any updatable field

PUT    /api/v1/courses/:id/publish
  Who: Admin only
  What: sets is_published = true (makes course visible to students)

POST   /api/v1/courses/:id/lectures
  Who: Admin, Teacher
  Body: { title, description, video_url, duration_seconds, is_free, order_index }

PUT    /api/v1/courses/:id/lectures/:lectureId
  Who: Admin, Teacher (only if they uploaded it)
  Body: any updatable field

DELETE /api/v1/courses/:id/lectures/:lectureId
  Who: Admin only

POST   /api/v1/courses/:id/enroll
  Who: Admin (manual enrollment), or Student (after payment)
  Body: { student_id, payment_id (optional) }
```

---

## Part 4 — Backend Service Logic (How It Really Works)

### 4.1 — Creating a Student (Full Flow)

```
adminController.createStudent receives the request

Step 1: Validate the body with zod schema
Step 2: Check if email already exists in auth.users
Step 3: Create Supabase Auth user:
          supabase.auth.admin.createUser({
            email: body.email,
            password: auto-generate a temp password,
            email_confirm: true,
            user_metadata: { full_name: body.full_name, role: 'student' }
          })
Step 4: The handle_new_user trigger runs automatically
        It creates the public.users row
Step 5: Create the public.students row:
          supabase.from('students').insert({
            user_id: the new auth user's id,
            school_name: body.school_name,
            board: body.board,
            ...all other student fields
          })
Step 6: If class_id was provided, create class_enrollments row
Step 7: Send welcome email via Resend with their login details
Step 8: Log to audit_log: action = 'CREATE_STUDENT'
Step 9: Return the created student with 201 status
```

### 4.2 — Bulk Fee Creation (Full Flow)

```
adminController.bulkCreateFees receives the request

Step 1: Validate body — class_id, amount, due_date, description required
Step 2: Fetch all active students in this class:
          SELECT s.id FROM students s
          JOIN class_enrollments ce ON ce.student_id = s.id
          WHERE ce.class_id = body.class_id
          AND ce.is_active = true
          AND s.is_active = true
Step 3: For each student, check if a fee for this month already exists
        (prevent duplicate fees)
Step 4: Insert all fee records in a single batch insert
Step 5: Return { created: 23, skipped: 2 } (skipped = already had a fee)
```

### 4.3 — Marking Attendance (Full Flow)

```
Teacher submits the attendance form for Class 10 on May 20, 2024

Step 1: Validate: class_id, date, records[] are all present
Step 2: Check teacher is assigned to this class:
          SELECT id FROM teacher_assignments
          WHERE teacher_id = req.user's teacher id
          AND class_id = body.class_id
        If not found → 403 Forbidden
Step 3: Upsert all records in one query:
          supabase.from('attendance').upsert(
            records.map(r => ({
              student_id: r.student_id,
              class_id: body.class_id,
              date: body.date,
              status: r.status,
              notes: r.notes,
              marked_by: req.user.id
            })),
            { onConflict: 'student_id,class_id,date' }
          )
        Upsert = insert if not exists, update if exists
        This allows teachers to correct attendance they already marked
Step 4: Log to audit_log
Step 5: Return { marked: 23 }
```

---

## Part 5 — Frontend Pages (Admin Panel)

### 5.1 — Admin Sidebar Navigation

```
Admin sees these links in the sidebar:

  Dashboard           /admin/dashboard
  ──────────────────
  Students            /admin/students
  Teachers            /admin/teachers
  Classes             /admin/classes
  ──────────────────
  Attendance          /admin/attendance
  Fees                /admin/fees
  Payments            /admin/payments
  ──────────────────
  Courses             /admin/courses
  Materials           /admin/materials (optional)
  ──────────────────
  Admissions          /admin/admissions
  Analytics           /admin/analytics
```

Teacher sees:
```
  Dashboard           /teacher/dashboard
  ──────────────────
  My Classes          /teacher/classes
  Attendance          /teacher/attendance
  ──────────────────
  Upload Material     /teacher/materials/upload
  Upload Lecture      /teacher/lectures/upload
  ──────────────────
  Profile             /teacher/profile
```

---

### 5.2 — Student Management Page (/admin/students)

```
LAYOUT:

[Page Title: Students]   [+ Add Student Button]

[Search bar: Search by name, email, roll number]
[Filter: Class dropdown | Board dropdown | Status dropdown]

[TABLE]
  Name        | School           | Class    | Board | Attendance | Fee Status | Actions
  ─────────────────────────────────────────────────────────────────────────────────────
  Ravi Patel  | DPS Ahmedabad    | Class 10 | CBSE  | 85%        | ₹2500 due  | View Edit
  Priya Shah  | St. Xavier's     | Class 12 | ICSE  | 92%        | Paid       | View Edit
  Amit Kumar  | Govt High School | Class 10 | SSC   | 71%        | Overdue    | View Edit

[Pagination: Previous 1 2 3 ... Next]
```

**Clicking "+ Add Student" opens a form with these fields:**

```
PERSONAL INFORMATION
  Full Name *          [text input]
  Email *              [email input]
  Phone *              [phone input]
  Date of Birth        [date picker]

SCHOOL INFORMATION
  School Name *        [text input]      ← important field
  Board *              [select: CBSE / ICSE / SSC / GSEB / Other]
  Medium               [select: English / Hindi / Gujarati / Other]

PARENT INFORMATION
  Parent Name          [text input]
  Parent Phone         [phone input]

ENROLL IN CLASS
  Select Class         [dropdown of all classes]   ← optional on creation

ADDRESS
  Address              [textarea]

[Cancel]  [Add Student]
```

**Clicking "View" on a student opens the student detail page:**

```
Student: Ravi Patel
School: DPS Ahmedabad | Board: CBSE | Medium: English

[TABS]
  Overview | Classes | Attendance | Fees & Payments | Profile

TAB: Overview
  Photo + Name + Email + Phone
  School Name, Board, Medium
  Parent: Mr. Suresh Patel — 9876543210
  Address: 123 MG Road, Ahmedabad
  Admission Date: January 15, 2024
  Status: Active [Deactivate button]

TAB: Classes
  Class 10 – Batch A      Enrolled: Jan 15, 2024    [Remove]
  JEE Foundation Batch    Enrolled: Feb 1, 2024     [Remove]
  [+ Enroll in another class]

TAB: Attendance
  [Month/Year selector]

  Class 10 – Batch A
  Present: 18   Absent: 3   Late: 1   Total: 22
  Percentage: ██████████░░░  82%

  [Calendar view showing each day: Green=present, Red=absent, Yellow=late]

TAB: Fees & Payments
  [+ Add Fee button]

  Fee               Amount    Due Date     Status    Actions
  ────────────────────────────────────────────────────────
  June Tuition      ₹2,500   Jun 1, 2024  Pending   [Record Payment]
  May Tuition       ₹2,500   May 1, 2024  Paid      [View Receipt]
  Admission Fee     ₹5,000   Jan 15, 2024 Paid      [View Receipt]
```

---

### 5.3 — Class Management Page (/admin/classes)

```
LAYOUT:

[Page Title: Classes]    [+ Create Class button]

[CLASS CARDS GRID]

  ┌─────────────────────┐   ┌─────────────────────┐
  │ Class 10 – Batch A  │   │ Class 12 – Science  │
  │ Grade 10 | 2024-25  │   │ Grade 12 | 2024-25  │
  │                     │   │                     │
  │ 👥 23 Students      │   │ 👥 18 Students      │
  │ 👨‍🏫 2 Teachers       │   │ 👨‍🏫 3 Teachers       │
  │                     │   │                     │
  │ [Manage] [Edit]     │   │ [Manage] [Edit]     │
  └─────────────────────┘   └─────────────────────┘
```

**Clicking "Manage" on a class opens:**

```
Class: Class 10 – Batch A
Grade: 10 | Section: A | Year: 2024-2025

[TABS]
  Students | Teachers | Materials | Lectures | Attendance

TAB: Students
  [+ Enroll Student button]  [Bulk Enroll from CSV]

  Name         | School           | Board | Status
  ─────────────────────────────────────────────────
  Ravi Patel   | DPS Ahmedabad    | CBSE  | Active   [Remove]
  Priya Shah   | St. Xavier's     | ICSE  | Active   [Remove]

TAB: Teachers
  [+ Assign Teacher button]

  Name         | Subject   | Assigned Date
  ─────────────────────────────────────────
  Mr. Sharma   | Physics   | Jan 15, 2024   [Remove]
  Ms. Patel    | Chemistry | Feb 1, 2024    [Remove]

TAB: Attendance
  [Date Picker]  [Mark Attendance button → goes to attendance marking page]

  Today's Summary (May 20, 2024):
  Present: 20 | Absent: 2 | Late: 1
  Not marked yet: 0

TAB: Materials
  List of all materials uploaded for this class
  [Upload New Material]

TAB: Lectures
  List of all lectures for this class
  [Upload New Lecture]
```

---

### 5.4 — Attendance Marking Page (/admin/attendance or /teacher/attendance)

```
LAYOUT:

[Page Title: Mark Attendance]

Class:   [dropdown — admin sees all, teacher sees only their classes]
Date:    [date picker, default = today]

[Load Students button]

─────────────────────────────────────────────────────
MARK ALL:  [Present] [Absent]   ← marks all at once, teacher can change individuals

Student Name        | Status              | Notes
────────────────────────────────────────────────────
Ravi Patel          | ● Present ○ Absent ○ Late ○ Excused  |  [notes...]
Priya Shah          | ○ Present ● Absent ○ Late ○ Excused  |  [notes...]
Amit Kumar          | ○ Present ○ Absent ● Late ○ Excused  |  Arrived 10 min late
────────────────────────────────────────────────────

Summary: 20 Present | 2 Absent | 1 Late

[Save Attendance]
```

**How the form works:**
```
1. Teacher selects their class from the dropdown
2. Teacher picks a date
3. Clicks "Load Students"
4. API fetches all students enrolled in that class
5. If attendance was already marked for that date, it pre-fills the status
6. Teacher adjusts any wrong entries
7. Clicks "Save Attendance"
8. API upserts all records
9. Shows success toast: "Attendance saved for 23 students"
```

---

### 5.5 — Fee Management Page (/admin/fees)

```
LAYOUT:

[Page Title: Fees]

[TABS: All | Pending | Overdue | Paid]

[Filter: Class | Month | Year]

[+ Add Fee]   [+ Bulk Fee for Class]

Student          | Description          | Amount  | Due Date    | Status   | Action
─────────────────────────────────────────────────────────────────────────────────────
Ravi Patel       | June 2024 Tuition   | ₹2,500  | Jun 1, 2024 | Pending  | [Collect]
Priya Shah       | June 2024 Tuition   | ₹2,500  | Jun 1, 2024 | Paid     | [Receipt]
Amit Kumar       | May 2024 Tuition    | ₹2,500  | May 1, 2024 | Overdue  | [Collect]

SUMMARY CARDS (top of page):
  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
  │ Total Due    │  │ Collected    │  │ Overdue      │  │ This Month   │
  │ ₹1,25,000   │  │ ₹98,500     │  │ ₹15,000     │  │ ₹45,000     │
  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘
```

**"+ Add Fee" form:**
```
Student:       [searchable dropdown — type name to search]
Class:         [dropdown — optional, for reference]
Fee Type:      [select: Tuition / Admission / Exam / Material / Other]
Amount:        [number input]
Due Date:      [date picker]
Description:   [text input — e.g. "June 2024 Tuition Fee"]

[Cancel]  [Add Fee]
```

**"+ Bulk Fee for Class" form:**
```
Class:         [dropdown — select a class]
               Shows: "This will create fees for 23 active students"
Fee Type:      [select]
Amount:        [number input]
Due Date:      [date picker]
Description:   [text input]

[Cancel]  [Create for All Students]
```

**"Collect Payment" form (when clicking Collect on a fee):**
```
Student: Ravi Patel
Fee: June 2024 Tuition — ₹2,500 due Jun 1, 2024

Amount:          [number input, pre-filled with ₹2,500]
                 (can be less for partial payment)
Payment Method:  [select: Cash / UPI / Bank Transfer / Card]
Payment Date:    [date picker, default = today]
Transaction ID:  [text input — optional, for UPI/bank reference]
Notes:           [textarea — optional]

[Cancel]  [Record Payment]
```

---

### 5.6 — Course Management Page (/admin/courses)

```
[Page Title: Courses]   [+ Create Course]

[COURSE CARDS]

  ┌───────────────────────────────────────┐
  │  [Thumbnail Image]                    │
  │  JEE Physics Preparation              │
  │  45 lectures · ₹4,999               │
  │  Published ✓  |  234 students        │
  │  [Manage] [Edit] [Unpublish]          │
  └───────────────────────────────────────┘

Clicking "Manage" opens:

Course: JEE Physics Preparation

  [TABS: Overview | Lectures | Enrolled Students]

  TAB: Overview
    Title, Description, Price, Thumbnail
    [Edit Details]  [Publish / Unpublish]

  TAB: Lectures
    [+ Add Lecture]

    Order | Title                         | Duration | Free Preview | Actions
    ──────────────────────────────────────────────────────────────────────────
    1     | Introduction to Mechanics     | 45 min   | Yes          | Edit Del
    2     | Newton's Laws                 | 62 min   | No           | Edit Del
    3     | Work, Energy, Power           | 55 min   | No           | Edit Del

    [Drag to reorder]

  TAB: Enrolled Students
    Shows all students who enrolled in this course
    With enrollment date and payment status
```

**"+ Add Lecture" form:**
```
Title:          [text input]
Description:    [textarea]
Video URL:      [text input — paste Supabase Storage URL or YouTube link]
OR
Upload Video:   [file upload — for direct upload to private-lectures bucket]
Duration:       [number input in minutes]
Free Preview:   [toggle — Yes/No]
Order:          [number — position in course curriculum]

[Cancel]  [Add Lecture]
```

---

## Part 6 — Teacher Dashboard

After login, teachers see a personalized dashboard.

```
TEACHER DASHBOARD LAYOUT:

Good morning, Mr. Sharma

QUICK STATS (today)
  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
  │ My Classes: 3   │  │ Total Students  │  │ Pending Today   │
  │                 │  │ Across Classes  │  │ Attendance Mark │
  │                 │  │ 67 students     │  │ 2 classes       │
  └─────────────────┘  └─────────────────┘  └─────────────────┘

MY CLASSES
  Class 10 – Batch A  | 23 students  | Attendance today: Marked ✓
  Class 12 – Science  | 18 students  | Attendance today: Not marked ⚠

RECENT ACTIVITY
  You uploaded "Chapter 5 Notes" to Class 10 — 2 days ago
  You marked attendance for Class 12 — May 18, 2024

[Mark Attendance]   [Upload Material]   [Upload Lecture]
```

**Teacher Navigation:**
```
Teacher can only see and do:
  - Their assigned classes
  - Students in those classes (not all students)
  - Attendance for their classes
  - Upload materials/lectures to their classes
  - Cannot see: fees, payments, salaries, other teachers' data
```

---

## Part 7 — Frontend Components Needed

These are the specific React components you need to build for this panel:

```
components/features/admin/

  students/
    StudentTable.tsx        → sortable table with search and filter
    StudentForm.tsx         → create/edit form with all fields including school_name
    StudentDetail.tsx       → full student profile with tabs
    EnrollStudentModal.tsx  → modal to pick a class and enroll a student
    BulkImportModal.tsx     → CSV upload for batch student creation (Phase 3)

  classes/
    ClassCard.tsx           → card showing class name, student count, teacher count
    ClassForm.tsx           → create/edit class form
    ClassDetail.tsx         → class detail with tabs (students, teachers, attendance)
    EnrollStudentModal.tsx  → search and select a student to add to class
    AssignTeacherModal.tsx  → search and select a teacher to assign

  attendance/
    AttendanceMarker.tsx    → the main attendance marking interface
    AttendanceCalendar.tsx  → monthly calendar view per student
    AttendanceReport.tsx    → monthly summary table for a class

  fees/
    FeeTable.tsx            → sortable fee list with filters
    FeeForm.tsx             → add single fee form
    BulkFeeForm.tsx         → create fee for entire class
    CollectPaymentModal.tsx → record a payment against a fee
    FeeReceiptModal.tsx     → printable receipt layout

  courses/
    CourseCard.tsx          → course card with thumbnail, price, student count
    CourseForm.tsx          → create/edit course
    LectureForm.tsx         → add/edit lecture inside a course
    LectureList.tsx         → draggable list of lectures in order

  shared/
    SummaryCard.tsx         → the stat cards at top of pages (Total Due, Collected, etc.)
    StatusBadge.tsx         → colored badge for status (paid=green, overdue=red, pending=yellow)
    SearchableDropdown.tsx  → type to search and select a student or teacher
```

---

## Part 8 — Data Flow Diagram (How It All Connects)

### Creating a Student and Assigning to a Class

```
ADMIN BROWSER
    │
    │  Fills out student form
    │  Submits form
    │
    ▼
NEXT.JS (form action or api.post)
    │
    │  POST /api/v1/students
    │  Body: { full_name, email, school_name, board, class_id, ... }
    │  Header: Authorization: Bearer <admin JWT>
    │
    ▼
NODE.JS API
    │
    ├── requireRole('admin') checks JWT + role
    ├── zod validates the body
    ├── students.service.createStudent() runs:
    │       supabase.auth.admin.createUser(...)   → creates auth user
    │       supabase.from('students').insert(...) → creates student row
    │       supabase.from('class_enrollments').insert(...) → enrolls in class
    │       emailService.sendWelcome(...)         → sends login email
    │       auditService.log(...)                 → logs the action
    │
    ▼
SUPABASE DATABASE
    │
    ├── auth.users gets a new row (email, hashed password)
    ├── handle_new_user trigger fires → creates public.users row
    ├── public.students gets a new row with school_name, board, etc.
    └── public.class_enrollments gets a new row

    ▼
NODE.JS sends back:
    HTTP 201
    { student: { id, full_name, school_name, roll_number, ... } }

    ▼
NEXT.JS receives response
    → Shows success toast: "Ravi Patel added successfully"
    → Refreshes the student table
    → Or navigates to the student's detail page
```

### Marking Attendance

```
TEACHER BROWSER
    │
    │  Selects class and date
    │  Clicks "Load Students"
    │
    ▼
NEXT.JS
    │
    │  GET /api/v1/classes/:classId/students
    │  (fetches the student list for this class)
    │
    ▼
NODE.JS → fetches students → returns list

TEACHER marks each student (Present / Absent / Late)
Clicks "Save Attendance"

    │
    │  POST /api/v1/attendance/mark
    │  Body: { class_id, date, records: [...] }
    │
    ▼
NODE.JS API
    │
    ├── requireRole('admin', 'teacher') checks
    ├── If teacher: verifies they are assigned to this class
    ├── zod validates records array
    ├── attendance.service.markAttendance() runs:
    │       supabase.from('attendance').upsert([...23 records...])
    │       auditService.log(...)
    │
    ▼
SUPABASE DATABASE
    └── attendance table gets 23 rows upserted

NODE.JS returns: { marked: 23 }

NEXT.JS shows: "Attendance saved for 23 students ✓"
```

---

## Part 9 — Zod Validation Schemas for All Forms

### Student Schema

```javascript
// apps/api/src/schemas/student.schema.js

const createStudentSchema = z.object({
  full_name:     z.string().min(2).max(100).trim(),
  email:         z.string().email(),
  phone:         z.string().regex(/^\+?[0-9]{10,15}$/),
  date_of_birth: z.string().date().optional().nullable(),

  // School information (new fields)
  school_name:   z.string().min(2).max(200).trim().optional().nullable(),
  board:         z.enum(['CBSE', 'ICSE', 'SSC', 'GSEB', 'OTHER']).optional().nullable(),
  medium:        z.enum(['English', 'Hindi', 'Gujarati', 'Other']).optional().nullable(),

  // Parent info
  parent_name:   z.string().max(100).optional().nullable(),
  parent_phone:  z.string().regex(/^\+?[0-9]{10,15}$/).optional().nullable(),

  address:       z.string().max(500).optional().nullable(),
  class_id:      z.string().uuid().optional().nullable(),
})

const updateStudentSchema = createStudentSchema
  .omit({ email: true })   // cannot change email through update
  .partial()               // all fields are optional in update
```

### Attendance Schema

```javascript
// apps/api/src/schemas/attendance.schema.js

const attendanceRecordSchema = z.object({
  student_id: z.string().uuid(),
  status:     z.enum(['present', 'absent', 'late', 'excused']),
  notes:      z.string().max(300).optional().nullable(),
})

const markAttendanceSchema = z.object({
  class_id: z.string().uuid(),
  date:     z.string().date(),  // format: "2024-05-20"
  records:  z.array(attendanceRecordSchema).min(1).max(500),
})
```

### Fee Schema

```javascript
// apps/api/src/schemas/fee.schema.js

const createFeeSchema = z.object({
  student_id:  z.string().uuid(),
  class_id:    z.string().uuid().optional().nullable(),
  amount:      z.number().positive().max(1000000),
  due_date:    z.string().date(),
  fee_type:    z.enum(['tuition', 'admission', 'exam', 'material', 'other']),
  description: z.string().min(3).max(200).trim(),
})

const bulkCreateFeeSchema = z.object({
  class_id:    z.string().uuid(),
  amount:      z.number().positive().max(1000000),
  due_date:    z.string().date(),
  fee_type:    z.enum(['tuition', 'admission', 'exam', 'material', 'other']),
  description: z.string().min(3).max(200).trim(),
})

const recordPaymentSchema = z.object({
  student_id:      z.string().uuid(),
  fee_id:          z.string().uuid(),
  amount:          z.number().positive(),
  payment_method:  z.enum(['cash', 'upi', 'bank_transfer', 'card', 'razorpay', 'stripe']),
  payment_date:    z.string().date(),
  transaction_id:  z.string().max(200).optional().nullable(),
  notes:           z.string().max(500).optional().nullable(),
})
```

---

## Part 10 — RLS Policies Specific to Admin/Teacher Panel

Add these policies to your existing policy files.

```sql
-- Teachers can only read students in their assigned classes
CREATE POLICY "teacher_read_class_students"
  ON public.students FOR SELECT
  USING (
    -- Is this user a teacher assigned to a class this student is in?
    EXISTS (
      SELECT 1
      FROM public.teacher_assignments ta
      JOIN public.teachers t ON t.id = ta.teacher_id
      JOIN public.class_enrollments ce ON ce.class_id = ta.class_id
      WHERE t.user_id = auth.uid()
        AND ce.student_id = students.id
        AND ce.is_active = true
    )
  );

-- Teachers can only read class_enrollments for their classes
CREATE POLICY "teacher_read_own_class_enrollments"
  ON public.class_enrollments FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.teacher_assignments ta
      JOIN public.teachers t ON t.id = ta.teacher_id
      WHERE t.user_id = auth.uid()
        AND ta.class_id = class_enrollments.class_id
    )
  );

-- Teachers can only read classes they are assigned to
CREATE POLICY "teacher_read_assigned_classes"
  ON public.classes FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.teacher_assignments ta
      JOIN public.teachers t ON t.id = ta.teacher_id
      WHERE t.user_id = auth.uid()
        AND ta.class_id = classes.id
    )
    OR
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );

-- Teachers can insert attendance only for their assigned classes
CREATE POLICY "teacher_insert_attendance"
  ON public.attendance FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.teacher_assignments ta
      JOIN public.teachers t ON t.id = ta.teacher_id
      WHERE t.user_id = auth.uid()
        AND ta.class_id = attendance.class_id
    )
    OR
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );

-- Teachers can update attendance they already marked
CREATE POLICY "teacher_update_own_attendance"
  ON public.attendance FOR UPDATE
  USING (
    marked_by = auth.uid()
    OR
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );
```

---

## Part 11 — Checklist Before Building

```
DATABASE
  [ ] Migration 018 run (school_name, board, medium added to students)
  [ ] All existing migrations already run (001 through 017)
  [ ] New RLS policies from Part 10 run in Supabase SQL Editor
  [ ] Verified: teachers can only query their class data

BACKEND
  [ ] Student schema updated with school_name, board, medium fields
  [ ] createStudent service sends welcome email via Resend
  [ ] bulkCreateFees service works (no duplicate fees)
  [ ] markAttendance service uses upsert (no duplicate attendance)
  [ ] Teacher class assignment check in attendance middleware
  [ ] All routes protected with requireRole correctly
  [ ] Audit log entries for: create student, record payment, mark attendance

FRONTEND — ADMIN
  [ ] Student table with search by name / school / class / board
  [ ] Student form includes school_name, board, medium fields
  [ ] Student detail page has 4 tabs (Overview, Classes, Attendance, Fees)
  [ ] Class management with student list and teacher list
  [ ] Attendance marking page with bulk mark all + individual override
  [ ] Fee table with pending/overdue filter
  [ ] Bulk fee creation for entire class
  [ ] Collect payment modal linked to a specific fee
  [ ] Course management with lecture ordering

FRONTEND — TEACHER
  [ ] Teacher only sees their assigned classes
  [ ] Attendance page pre-filtered to teacher's classes
  [ ] Cannot navigate to /admin/* routes (middleware blocks this)
```

---

## Summary — What Admin Can Do vs Teacher

```
Feature                    Admin    Teacher
──────────────────────────────────────────
Add Students               ✓        ✗
Edit Students              ✓        ✗
View All Students          ✓        Own classes only
Create Classes             ✓        ✗
Assign Teachers to Class   ✓        ✗
Enroll Students in Class   ✓        ✗
Mark Attendance            ✓        Own classes only
View Attendance            ✓        Own classes only
Add Fees                   ✓        ✗
Record Payments            ✓        ✗
View Fees & Payments       ✓        ✗
Upload Materials           ✓        Own classes only
Upload Lectures            ✓        Own classes only
Create Courses             ✓        ✗
Manage Admissions          ✓        ✗
View Analytics             ✓        ✗
View Teacher Salaries      ✓        ✗
```

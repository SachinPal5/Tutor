# Project File Structure

```
tuition-system/
│
├── apps/
│   │
│   ├── web/                                        # Next.js Frontend
│   │   ├── app/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   │
│   │   │   ├── (public)/
│   │   │   │   ├── layout.tsx
│   │   │   │   ├── page.tsx
│   │   │   │   ├── courses/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── admissions/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── auth/
│   │   │   │       ├── login/
│   │   │   │       │   └── page.tsx
│   │   │   │       ├── signup/
│   │   │   │       │   └── page.tsx
│   │   │   │       ├── verify-email/
│   │   │   │       │   └── page.tsx
│   │   │   │       ├── error/
│   │   │   │       │   └── page.tsx
│   │   │   │       └── callback/
│   │   │   │           └── route.ts
│   │   │   │
│   │   │   ├── (student)/
│   │   │   │   ├── layout.tsx
│   │   │   │   ├── dashboard/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── classes/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   └── [classId]/
│   │   │   │   │       └── page.tsx
│   │   │   │   ├── materials/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   └── [materialId]/
│   │   │   │   │       └── page.tsx
│   │   │   │   ├── lectures/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   └── [lectureId]/
│   │   │   │   │       └── page.tsx
│   │   │   │   ├── courses/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   └── [courseId]/
│   │   │   │   │       └── page.tsx
│   │   │   │   ├── attendance/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── fees/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── profile/
│   │   │   │       └── page.tsx
│   │   │   │
│   │   │   ├── (teacher)/
│   │   │   │   ├── layout.tsx
│   │   │   │   ├── dashboard/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── classes/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   └── [classId]/
│   │   │   │   │       ├── page.tsx
│   │   │   │   │       ├── attendance/
│   │   │   │   │       │   └── page.tsx
│   │   │   │   │       └── materials/
│   │   │   │   │           └── page.tsx
│   │   │   │   ├── lectures/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   └── upload/
│   │   │   │   │       └── page.tsx
│   │   │   │   └── profile/
│   │   │   │       └── page.tsx
│   │   │   │
│   │   │   └── (admin)/
│   │   │       ├── layout.tsx
│   │   │       ├── dashboard/
│   │   │       │   └── page.tsx
│   │   │       ├── students/
│   │   │       │   ├── page.tsx
│   │   │       │   ├── new/
│   │   │       │   │   └── page.tsx
│   │   │       │   └── [studentId]/
│   │   │       │       └── page.tsx
│   │   │       ├── teachers/
│   │   │       │   ├── page.tsx
│   │   │       │   ├── new/
│   │   │       │   │   └── page.tsx
│   │   │       │   └── [teacherId]/
│   │   │       │       └── page.tsx
│   │   │       ├── classes/
│   │   │       │   ├── page.tsx
│   │   │       │   ├── new/
│   │   │       │   │   └── page.tsx
│   │   │       │   └── [classId]/
│   │   │       │       └── page.tsx
│   │   │       ├── courses/
│   │   │       │   ├── page.tsx
│   │   │       │   ├── new/
│   │   │       │   │   └── page.tsx
│   │   │       │   └── [courseId]/
│   │   │       │       └── page.tsx
│   │   │       ├── attendance/
│   │   │       │   └── page.tsx
│   │   │       ├── fees/
│   │   │       │   ├── page.tsx
│   │   │       │   └── new/
│   │   │       │       └── page.tsx
│   │   │       ├── payments/
│   │   │       │   ├── page.tsx
│   │   │       │   └── new/
│   │   │       │       └── page.tsx
│   │   │       ├── admissions/
│   │   │       │   ├── page.tsx
│   │   │       │   └── [admissionId]/
│   │   │       │       └── page.tsx
│   │   │       └── analytics/
│   │   │           └── page.tsx
│   │   │
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Input.tsx
│   │   │   │   ├── Modal.tsx
│   │   │   │   ├── Table.tsx
│   │   │   │   ├── Badge.tsx
│   │   │   │   ├── Card.tsx
│   │   │   │   ├── Select.tsx
│   │   │   │   ├── Textarea.tsx
│   │   │   │   ├── Spinner.tsx
│   │   │   │   ├── Avatar.tsx
│   │   │   │   ├── Pagination.tsx
│   │   │   │   └── FileUpload.tsx
│   │   │   │
│   │   │   ├── layout/
│   │   │   │   ├── Navbar.tsx
│   │   │   │   ├── Sidebar.tsx
│   │   │   │   ├── Footer.tsx
│   │   │   │   ├── AdminSidebar.tsx
│   │   │   │   ├── TeacherSidebar.tsx
│   │   │   │   └── StudentSidebar.tsx
│   │   │   │
│   │   │   └── features/
│   │   │       ├── auth/
│   │   │       │   ├── LoginForm.tsx
│   │   │       │   └── SignupForm.tsx
│   │   │       ├── students/
│   │   │       │   ├── StudentCard.tsx
│   │   │       │   ├── StudentTable.tsx
│   │   │       │   ├── StudentForm.tsx           (school_name, board, medium fields)
│   │   │       │   ├── StudentDetail.tsx          (tabs: Overview / Classes / Attendance / Fees)
│   │   │       │   ├── EnrollStudentModal.tsx
│   │   │       │   └── BulkImportModal.tsx
│   │   │       ├── teachers/
│   │   │       │   ├── TeacherCard.tsx
│   │   │       │   ├── TeacherTable.tsx
│   │   │       │   └── TeacherForm.tsx
│   │   │       ├── classes/
│   │   │       │   ├── ClassCard.tsx
│   │   │       │   ├── ClassForm.tsx
│   │   │       │   ├── ClassDetail.tsx            (tabs: Students / Teachers / Attendance / Materials)
│   │   │       │   ├── EnrollStudentModal.tsx
│   │   │       │   └── AssignTeacherModal.tsx
│   │   │       ├── courses/
│   │   │       │   ├── CourseCard.tsx
│   │   │       │   ├── CourseList.tsx
│   │   │       │   ├── CourseForm.tsx
│   │   │       │   └── LectureList.tsx            (draggable order)
│   │   │       ├── lectures/
│   │   │       │   ├── LectureCard.tsx
│   │   │       │   ├── VideoPlayer.tsx
│   │   │       │   └── LectureForm.tsx
│   │   │       ├── materials/
│   │   │       │   ├── MaterialCard.tsx
│   │   │       │   └── MaterialUploadForm.tsx
│   │   │       ├── attendance/
│   │   │       │   ├── AttendanceMarker.tsx       (bulk mark + individual override)
│   │   │       │   ├── AttendanceTable.tsx
│   │   │       │   ├── AttendanceCalendar.tsx     (monthly calendar per student)
│   │   │       │   └── AttendanceReport.tsx       (class monthly summary table)
│   │   │       ├── fees/
│   │   │       │   ├── FeeTable.tsx
│   │   │       │   ├── FeeForm.tsx
│   │   │       │   ├── BulkFeeForm.tsx            (create fee for entire class)
│   │   │       │   └── CollectPaymentModal.tsx    (record payment against a fee)
│   │   │       ├── payments/
│   │   │       │   ├── PaymentTable.tsx
│   │   │       │   └── FeeReceiptModal.tsx        (printable receipt)
│   │   │       ├── admissions/
│   │   │       │   ├── AdmissionForm.tsx          (school_name, board, medium fields)
│   │   │       │   └── AdmissionTable.tsx
│   │   │       ├── analytics/
│   │   │       │   ├── RevenueChart.tsx
│   │   │       │   ├── AttendanceChart.tsx
│   │   │       │   └── EnrollmentChart.tsx
│   │   │       └── shared/
│   │   │           ├── SummaryCard.tsx            (stat cards: Total Due, Collected, etc.)
│   │   │           ├── StatusBadge.tsx            (colored: paid=green, overdue=red)
│   │   │           └── SearchableDropdown.tsx     (type-to-search student or teacher)
│   │   │
│   │   ├── lib/
│   │   │   ├── supabase/
│   │   │   │   ├── client.ts
│   │   │   │   └── server.ts
│   │   │   └── api.ts
│   │   │
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   ├── useStudents.ts
│   │   │   ├── useClasses.ts
│   │   │   ├── useCourses.ts
│   │   │   ├── useAttendance.ts
│   │   │   ├── useFees.ts
│   │   │   └── useUpload.ts
│   │   │
│   │   ├── types/
│   │   │   └── index.ts
│   │   │
│   │   ├── middleware.ts
│   │   ├── next.config.ts
│   │   ├── tailwind.config.ts
│   │   ├── tsconfig.json
│   │   ├── .env.local
│   │   └── package.json
│   │
│   └── api/                                        # Node.js Backend
│       ├── src/
│       │   ├── app.js
│       │   │
│       │   ├── routes/
│       │   │   ├── index.js
│       │   │   ├── auth.routes.js
│       │   │   ├── students.routes.js
│       │   │   ├── teachers.routes.js
│       │   │   ├── classes.routes.js
│       │   │   ├── courses.routes.js
│       │   │   ├── materials.routes.js
│       │   │   ├── lectures.routes.js
│       │   │   ├── attendance.routes.js
│       │   │   ├── fees.routes.js
│       │   │   ├── payments.routes.js
│       │   │   └── admissions.routes.js
│       │   │
│       │   ├── controllers/
│       │   │   ├── auth.controller.js
│       │   │   ├── students.controller.js
│       │   │   ├── teachers.controller.js
│       │   │   ├── classes.controller.js
│       │   │   ├── courses.controller.js
│       │   │   ├── materials.controller.js
│       │   │   ├── lectures.controller.js
│       │   │   ├── attendance.controller.js
│       │   │   ├── fees.controller.js
│       │   │   ├── payments.controller.js
│       │   │   └── admissions.controller.js
│       │   │
│       │   ├── services/
│       │   │   ├── auth.service.js
│       │   │   ├── students.service.js
│       │   │   ├── teachers.service.js
│       │   │   ├── classes.service.js
│       │   │   ├── courses.service.js
│       │   │   ├── materials.service.js
│       │   │   ├── lectures.service.js
│       │   │   ├── attendance.service.js
│       │   │   ├── fees.service.js
│       │   │   ├── payments.service.js
│       │   │   ├── admissions.service.js
│       │   │   ├── storage.service.js
│       │   │   ├── email.service.js
│       │   │   └── audit.service.js
│       │   │
│       │   ├── middleware/
│       │   │   ├── requireAuth.js
│       │   │   ├── rateLimiter.js
│       │   │   ├── validate.js
│       │   │   ├── upload.js
│       │   │   ├── cache.js
│       │   │   └── errorHandler.js
│       │   │
│       │   ├── schemas/
│       │   │   ├── student.schema.js
│       │   │   ├── teacher.schema.js
│       │   │   ├── class.schema.js
│       │   │   ├── course.schema.js
│       │   │   ├── material.schema.js
│       │   │   ├── lecture.schema.js
│       │   │   ├── attendance.schema.js
│       │   │   ├── fee.schema.js
│       │   │   ├── payment.schema.js
│       │   │   └── admission.schema.js
│       │   │
│       │   ├── lib/
│       │   │   ├── supabase.js
│       │   │   └── logger.js
│       │   │
│       │   └── __tests__/
│       │       ├── setup.js
│       │       ├── auth.test.js
│       │       ├── students.test.js
│       │       ├── classes.test.js
│       │       ├── attendance.test.js
│       │       ├── fees.test.js
│       │       └── payments.test.js
│       │
│       ├── logs/
│       │   ├── error.log
│       │   └── combined.log
│       │
│       ├── jest.config.js
│       ├── .env
│       ├── .env.production
│       └── package.json
│
├── packages/
│   └── shared/
│       └── types/
│           ├── user.ts
│           ├── student.ts
│           ├── teacher.ts
│           ├── class.ts
│           ├── course.ts
│           ├── material.ts
│           ├── lecture.ts
│           ├── attendance.ts
│           ├── fee.ts
│           ├── payment.ts
│           └── admission.ts
│
├── supabase/
│   ├── migrations/
│   │   ├── 001_enable_extensions.sql
│   │   ├── 002_create_users.sql
│   │   ├── 003_create_students.sql
│   │   ├── 004_create_teachers.sql
│   │   ├── 005_create_classes.sql
│   │   ├── 006_create_class_enrollments.sql
│   │   ├── 007_create_teacher_assignments.sql
│   │   ├── 008_create_courses.sql
│   │   ├── 009_create_materials.sql
│   │   ├── 010_create_lectures.sql
│   │   ├── 011_create_payments.sql
│   │   ├── 012_create_course_enrollments.sql
│   │   ├── 013_create_attendance.sql
│   │   ├── 014_create_fees.sql
│   │   ├── 015_create_fee_payments.sql
│   │   ├── 016_create_admissions.sql
│   │   ├── 017_create_audit_log.sql
│   │   └── 018_add_student_school_fields.sql  (school_name, board, medium)
│   │
│   ├── policies/
│   │   ├── users.sql
│   │   ├── students.sql
│   │   ├── teachers.sql
│   │   ├── classes.sql
│   │   ├── materials.sql
│   │   ├── lectures.sql
│   │   ├── attendance.sql
│   │   ├── fees.sql
│   │   ├── payments.sql
│   │   └── admissions.sql
│   │
│   └── seed.sql
│
├── .github/
│   └── workflows/
│       ├── ci.yml
│       └── backup.yml
│
├── docs/
│   ├── PRODUCTION_GUIDE.md            (migrations, errors, deployment, CI/CD)
│   ├── ADMIN_TEACHER_PANEL_GUIDE.md   (admin & teacher panel — fees, attendance, students)
│   ├── DATABASE_AND_CONNECTION_GUIDE.md (how frontend ↔ backend ↔ Supabase connect)
│   ├── STUDENT_EXPERIENCE_GUIDE.md    (student portal UI/UX and engagement)
│   ├── SETUP_GUIDE.txt                (install order, library list, build phases)
│   ├── FILE_STRUCTURE.md              (this file)
│   ├── PROJECT_GUIDE.html             (visual phase-by-phase guide)
│   └── SETUP_NEW_SYSTEM.html          (step-by-step setup on a new/Windows machine)
│
├── .gitignore
├── package.json
├── pnpm-workspace.yaml
├── CLAUDE.md                          (AI assistant guidance — stays at root)
└── README.md                          (schema, API list, architecture)
```

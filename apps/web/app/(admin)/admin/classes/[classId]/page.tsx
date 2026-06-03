'use client';
import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import Link from 'next/link';
import { ArrowLeft, Users, DollarSign, ClipboardList, Settings, UserPlus, Trash2 } from 'lucide-react';
import api from '@/lib/api';
import type { Class, Student, Fee } from '@/types';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { PageSpinner } from '@/components/ui/Spinner';

const editSchema = z.object({
  name: z.string().min(2),
  grade: z.string().optional(),
  section: z.string().optional(),
  academic_year: z.string().regex(/^\d{4}-\d{4}$/, 'Format: 2024-2025').optional().or(z.literal('')),
  description: z.string().optional(),
  max_students: z.number().min(1).optional(),
  medium: z.enum(['English', 'Hindi', 'Gujarati', 'Other', '']).optional(),
});
type EditData = z.infer<typeof editSchema>;

const bulkFeeSchema = z.object({
  fee_type: z.string().min(1, 'Required'),
  amount: z.number().min(1, 'Required'),
  due_date: z.string().min(1, 'Required'),
  notes: z.string().optional(),
});
type BulkFeeData = z.infer<typeof bulkFeeSchema>;

const feeTypeOptions = [
  { value: 'tuition', label: 'Tuition' },
  { value: 'exam', label: 'Exam' },
  { value: 'material', label: 'Material' },
  { value: 'admission', label: 'Admission' },
  { value: 'other', label: 'Other' },
];

const feeBadgeMap: Record<string, 'yellow' | 'blue' | 'green' | 'red' | 'gray'> = {
  pending: 'yellow', partial: 'blue', paid: 'green', overdue: 'red',
};

type Tab = 'details' | 'students' | 'fees' | 'attendance';

interface EnrolledStudent {
  id: string;
  full_name: string;
  email: string;
  roll_number?: string;
  enrolled_at: string;
}

export default function ClassDetailPage() {
  const { classId } = useParams<{ classId: string }>();
  const router = useRouter();
  const [cls, setCls] = useState<Class | null>(null);
  const [tab, setTab] = useState<Tab>('details');

  const [enrolled, setEnrolled] = useState<EnrolledStudent[]>([]);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [enrollStudentId, setEnrollStudentId] = useState('');
  const [enrolling, setEnrolling] = useState(false);

  const [fees, setFees] = useState<Fee[]>([]);
  const [feesLoading, setFeesLoading] = useState(false);

  const { register: editReg, handleSubmit: editSubmit, reset, formState: { errors: editErrors, isSubmitting: editSaving } } = useForm<EditData>({
    resolver: zodResolver(editSchema),
  });

  const { register: feeReg, handleSubmit: feeSubmit, reset: feeReset, formState: { errors: feeErrors, isSubmitting: feeSubmitting } } = useForm<BulkFeeData>({
    resolver: zodResolver(bulkFeeSchema),
  });

  useEffect(() => {
    api.get(`/classes/${classId}`).then((r) => {
      setCls(r.data);
      reset({ ...r.data, medium: r.data.medium ?? '' });
    }).catch(() => toast.error('Class not found'));
  }, [classId, reset]);

  const loadEnrolled = useCallback(() => {
    api.get(`/classes/${classId}/students?limit=100`).then((r) => {
      setEnrolled(r.data.data ?? r.data);
    });
  }, [classId]);

  const loadFees = useCallback(() => {
    setFeesLoading(true);
    api.get('/fees', { params: { class_id: classId, limit: 100 } })
      .then((r) => setFees(r.data.data ?? r.data))
      .finally(() => setFeesLoading(false));
  }, [classId]);

  useEffect(() => {
    if (tab === 'students') {
      loadEnrolled();
      api.get('/students?limit=200').then((r) => setAllStudents(r.data.data ?? r.data));
    }
    if (tab === 'fees') loadFees();
  }, [tab, loadEnrolled, loadFees]);

  async function saveDetails(data: EditData) {
    try {
      await api.patch(`/classes/${classId}`, { ...data, medium: data.medium || null });
      toast.success('Class updated');
    } catch {
      toast.error('Update failed');
    }
  }

  async function enrollStudent() {
    if (!enrollStudentId) return;
    setEnrolling(true);
    try {
      await api.post(`/classes/${classId}/enroll`, { student_id: enrollStudentId });
      toast.success('Student enrolled');
      setEnrollStudentId('');
      loadEnrolled();
      setCls((c) => c ? { ...c, student_count: (c.student_count ?? 0) + 1 } : c);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error ?? 'Failed to enroll';
      toast.error(msg);
    } finally {
      setEnrolling(false);
    }
  }

  async function unenrollStudent(studentId: string) {
    if (!confirm('Remove this student from the class?')) return;
    try {
      await api.delete(`/classes/${classId}/enroll/${studentId}`);
      toast.success('Student removed');
      loadEnrolled();
      setCls((c) => c ? { ...c, student_count: Math.max(0, (c.student_count ?? 1) - 1) } : c);
    } catch {
      toast.error('Failed to remove');
    }
  }

  async function createBulkFees(data: BulkFeeData) {
    try {
      const res = await api.post('/fees/bulk-create', { ...data, class_id: classId });
      toast.success(`Created ${res.data.created} fees, skipped ${res.data.skipped} duplicates`);
      feeReset();
      loadFees();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error ?? 'Failed';
      toast.error(msg);
    }
  }

  if (!cls) return <PageSpinner />;

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: 'details', label: 'Details', icon: <Settings size={16} /> },
    { key: 'students', label: `Students (${cls.student_count ?? 0})`, icon: <Users size={16} /> },
    { key: 'fees', label: 'Fees', icon: <DollarSign size={16} /> },
    { key: 'attendance', label: 'Attendance', icon: <ClipboardList size={16} /> },
  ];

  const unenrolledStudents = allStudents.filter((s) => !enrolled.find((e) => e.id === s.id));

  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/classes"><Button variant="ghost" size="sm"><ArrowLeft size={16} /> Back</Button></Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{cls.name}</h1>
          <div className="flex items-center gap-2 mt-1 text-sm text-gray-500">
            {cls.grade && <span>Grade {cls.grade}</span>}
            {cls.section && <span>· Section {cls.section}</span>}
            {cls.medium && <Badge variant="blue">{cls.medium} Medium</Badge>}
            {cls.academic_year && <span>· {cls.academic_year}</span>}
          </div>
        </div>
      </div>

      <div className="flex gap-1 mb-6 border-b border-gray-200">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab === t.key
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.icon}{t.label}
          </button>
        ))}
      </div>

      {tab === 'details' && (
        <div className="max-w-xl">
          <Card>
            <CardHeader><h2 className="font-semibold text-gray-800">Edit Class</h2></CardHeader>
            <CardBody>
              <form onSubmit={editSubmit(saveDetails)} className="space-y-4">
                <Input label="Class Name" error={editErrors.name?.message} {...editReg('name')} />
                <div className="grid grid-cols-2 gap-4">
                  <Input label="Grade" {...editReg('grade')} />
                  <Input label="Section" {...editReg('section')} />
                  <Input label="Academic Year" placeholder="2024-2025" error={editErrors.academic_year?.message} {...editReg('academic_year')} />
                  <Input label="Max Students" type="number" {...editReg('max_students', { valueAsNumber: true })} />
                </div>
                <Select label="Medium" options={[
                  { value: '', label: 'Select medium' },
                  { value: 'English', label: 'English' },
                  { value: 'Hindi', label: 'Hindi' },
                  { value: 'Gujarati', label: 'Gujarati' },
                  { value: 'Other', label: 'Other' },
                ]} {...editReg('medium')} />
                <Textarea label="Description" {...editReg('description')} />
                <Button type="submit" loading={editSaving}>Save Changes</Button>
              </form>
            </CardBody>
          </Card>
        </div>
      )}

      {tab === 'students' && (
        <div className="space-y-6">
          <Card>
            <CardHeader><h2 className="font-semibold text-gray-800">Enroll Student</h2></CardHeader>
            <CardBody>
              <div className="flex gap-3 items-end">
                <div className="flex-1">
                  <Select
                    label="Select Student"
                    value={enrollStudentId}
                    onChange={(e) => setEnrollStudentId(e.target.value)}
                    options={[
                      { value: '', label: 'Choose a student...' },
                      ...unenrolledStudents.map((s) => ({
                        value: s.id,
                        label: `${s.full_name ?? s.email}${s.roll_number ? ` (${s.roll_number})` : ''}`,
                      })),
                    ]}
                  />
                </div>
                <Button onClick={enrollStudent} loading={enrolling} disabled={!enrollStudentId}>
                  <UserPlus size={16} /> Enroll
                </Button>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader><h2 className="font-semibold text-gray-800">Enrolled Students ({enrolled.length})</h2></CardHeader>
            <CardBody className="p-0">
              <Table>
                <Thead>
                  <Tr><Th>Name</Th><Th>Email</Th><Th>Roll No.</Th><Th>Enrolled On</Th><Th></Th></Tr>
                </Thead>
                <Tbody>
                  {enrolled.map((s) => (
                    <Tr key={s.id}>
                      <Td className="font-medium">{s.full_name}</Td>
                      <Td>{s.email}</Td>
                      <Td>{s.roll_number ?? '—'}</Td>
                      <Td>{new Date(s.enrolled_at).toLocaleDateString()}</Td>
                      <Td>
                        <Button variant="ghost" size="sm" onClick={() => unenrollStudent(s.id)}>
                          <Trash2 size={14} className="text-red-500" />
                        </Button>
                      </Td>
                    </Tr>
                  ))}
                  {enrolled.length === 0 && (
                    <Tr><Td colSpan={5} className="text-center text-gray-400 py-8">No students enrolled yet</Td></Tr>
                  )}
                </Tbody>
              </Table>
            </CardBody>
          </Card>
        </div>
      )}

      {tab === 'fees' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <h2 className="font-semibold text-gray-800">Bulk Create Fees</h2>
              <p className="text-sm text-gray-500 mt-1">Creates one fee record for every enrolled student in this class. Skips duplicates automatically.</p>
            </CardHeader>
            <CardBody>
              <form onSubmit={feeSubmit(createBulkFees)} className="grid grid-cols-2 gap-4">
                <Select label="Fee Type" options={feeTypeOptions} error={feeErrors.fee_type?.message} {...feeReg('fee_type')} />
                <Input label="Amount (₹)" type="number" error={feeErrors.amount?.message} {...feeReg('amount', { valueAsNumber: true })} />
                <Input label="Due Date" type="date" error={feeErrors.due_date?.message} {...feeReg('due_date')} />
                <Input label="Notes (optional)" {...feeReg('notes')} />
                <div className="col-span-2">
                  <Button type="submit" loading={feeSubmitting}>Create Fees for All Students</Button>
                </div>
              </form>
            </CardBody>
          </Card>

          <Card>
            <CardHeader><h2 className="font-semibold text-gray-800">Fee Records ({fees.length})</h2></CardHeader>
            <CardBody className="p-0">
              {feesLoading ? <div className="p-6"><PageSpinner /></div> : (
                <Table>
                  <Thead>
                    <Tr><Th>Student</Th><Th>Type</Th><Th>Amount</Th><Th>Due Date</Th><Th>Status</Th></Tr>
                  </Thead>
                  <Tbody>
                    {fees.map((f) => (
                      <Tr key={f.id}>
                        <Td className="font-medium">{f.student_name ?? '—'}</Td>
                        <Td>{f.fee_type}</Td>
                        <Td>₹{f.amount}</Td>
                        <Td>{new Date(f.due_date).toLocaleDateString()}</Td>
                        <Td><Badge variant={feeBadgeMap[f.status] ?? 'gray'}>{f.status}</Badge></Td>
                      </Tr>
                    ))}
                    {fees.length === 0 && (
                      <Tr><Td colSpan={5} className="text-center text-gray-400 py-8">No fees for this class yet</Td></Tr>
                    )}
                  </Tbody>
                </Table>
              )}
            </CardBody>
          </Card>
        </div>
      )}

      {tab === 'attendance' && (
        <div className="max-w-lg">
          <Card>
            <CardHeader><h2 className="font-semibold text-gray-800">Mark Attendance</h2></CardHeader>
            <CardBody>
              <p className="text-gray-600 text-sm mb-4">
                Go to the Attendance page — this class will be pre-selected so you can mark attendance immediately.
              </p>
              <Button onClick={() => router.push(`/admin/attendance?class_id=${classId}`)}>
                <ClipboardList size={16} /> Open Attendance for {cls.name}
              </Button>
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  );
}

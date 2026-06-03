'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { toast } from 'sonner';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import api from '@/lib/api';
import type { AttendanceRecord } from '@/types';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { PageSpinner } from '@/components/ui/Spinner';

const statusOptions = [
  { value: 'present', label: 'Present' },
  { value: 'absent', label: 'Absent' },
  { value: 'late', label: 'Late' },
  { value: 'excused', label: 'Excused' },
];

export default function TeacherAttendancePage() {
  const { classId } = useParams<{ classId: string }>();
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const [studentsRes, attRes] = await Promise.all([
        api.get(`/classes/${classId}/students`),
        api.get(`/attendance/${classId}`, { params: { date } }),
      ]);
      const existing: Record<string, string> = {};
      (attRes.data as AttendanceRecord[]).forEach((r) => { existing[r.student_id] = r.status; });
      setRecords(studentsRes.data.map((s: { id: string; full_name: string }) => ({
        student_id: s.id, student_name: s.full_name,
        status: existing[s.id] ?? 'present', date, class_id: classId,
      })));
    } catch { toast.error('Failed to load students'); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, [classId, date]);

  async function submit() {
    setSubmitting(true);
    try {
      await api.post('/attendance', { class_id: classId, date, records });
      toast.success('Attendance saved');
    } catch { toast.error('Failed to save'); }
    finally { setSubmitting(false); }
  }

  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <Link href={`/teacher/classes/${classId}`}><Button variant="ghost" size="sm"><ArrowLeft size={16} /> Back</Button></Link>
        <h1 className="text-2xl font-bold text-gray-900">Mark Attendance</h1>
      </div>
      <div className="mb-4">
        <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-40" />
      </div>
      {loading ? <PageSpinner /> : records.length > 0 ? (
        <>
          <Table>
            <Thead><Tr><Th>Student</Th><Th>Status</Th></Tr></Thead>
            <Tbody>
              {records.map((r, i) => (
                <Tr key={r.student_id}>
                  <Td className="font-medium">{r.student_name}</Td>
                  <Td>
                    <Select
                      options={statusOptions}
                      value={r.status}
                      onChange={(e) => setRecords((prev) => prev.map((x, j) => j === i ? { ...x, status: e.target.value as AttendanceRecord['status'] } : x))}
                      className="w-32"
                    />
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
          <div className="mt-4">
            <Button loading={submitting} onClick={submit}>Save Attendance</Button>
          </div>
        </>
      ) : <p className="text-gray-500 text-sm">No students in this class.</p>}
    </div>
  );
}

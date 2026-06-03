'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import api from '@/lib/api';
import type { Class, AttendanceRecord } from '@/types';
import { Select } from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { PageSpinner } from '@/components/ui/Spinner';

const statusOptions = [
  { value: 'present', label: 'Present' },
  { value: 'absent', label: 'Absent' },
  { value: 'late', label: 'Late' },
  { value: 'excused', label: 'Excused' },
];

export function AttendanceClient() {
  const searchParams = useSearchParams();
  const [classes, setClasses] = useState<Class[]>([]);
  const [selectedClass, setSelectedClass] = useState(searchParams.get('class_id') ?? '');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/classes?limit=100').then((r) => setClasses(r.data.data ?? r.data));
  }, []);

  async function loadAttendance() {
    if (!selectedClass) return;
    setLoading(true);

    try {
      const [studentsRes, attRes] = await Promise.all([
        api.get(`/classes/${selectedClass}/students`),
        api.get(`/attendance/${selectedClass}`, { params: { date } }),
      ]);

      const students = studentsRes.data;
      const existing: Record<string, string> = {};
      (attRes.data as AttendanceRecord[]).forEach((r) => {
        existing[r.student_id] = r.status;
      });

      setRecords(
        students.map((s: { id: string; full_name: string }) => ({
          student_id: s.id,
          student_name: s.full_name,
          status: existing[s.id] ?? 'present',
          date,
          class_id: selectedClass,
        }))
      );
    } catch {
      toast.error('Failed to load');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAttendance();
  }, [selectedClass, date]);

  async function submitAttendance() {
    setSubmitting(true);
    try {
      await api.post('/attendance', { class_id: selectedClass, date, records });
      toast.success('Attendance saved');
    } catch {
      toast.error('Failed to save attendance');
    } finally {
      setSubmitting(false);
    }
  }

  const classOptions = classes.map((c) => ({ value: c.id, label: c.name }));

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Attendance</h1>
      <div className="flex gap-4 mb-6 flex-wrap">
        <div className="w-56">
          <Select
            options={classOptions}
            placeholder="Select class"
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
          />
        </div>
        <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-40" />
      </div>
      {loading ? (
        <PageSpinner />
      ) : records.length > 0 ? (
        <>
          <Table>
            <Thead>
              <Tr>
                <Th>Student</Th>
                <Th>Status</Th>
              </Tr>
            </Thead>
            <Tbody>
              {records.map((r, i) => (
                <Tr key={r.student_id}>
                  <Td className="font-medium">{r.student_name}</Td>
                  <Td>
                    <Select
                      options={statusOptions}
                      value={r.status}
                      onChange={(e) =>
                        setRecords((prev) =>
                          prev.map((x, j) =>
                            j === i ? { ...x, status: e.target.value as AttendanceRecord['status'] } : x
                          )
                        )
                      }
                      className="w-32"
                    />
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
          <div className="mt-4">
            <Button loading={submitting} onClick={submitAttendance}>
              Save Attendance
            </Button>
          </div>
        </>
      ) : selectedClass ? (
        <p className="text-gray-500 text-sm">No students in this class.</p>
      ) : null}
    </div>
  );
}

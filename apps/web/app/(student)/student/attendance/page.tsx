'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import type { AttendanceRecord } from '@/types';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { PageSpinner } from '@/components/ui/Spinner';

const badgeMap: Record<string, 'green' | 'red' | 'yellow' | 'gray'> = {
  present: 'green', absent: 'red', late: 'yellow', excused: 'gray',
};

export default function StudentAttendancePage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/attendance/my').then((r) => setRecords(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageSpinner />;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Attendance</h1>
      <Table>
        <Thead><Tr><Th>Date</Th><Th>Class</Th><Th>Status</Th></Tr></Thead>
        <Tbody>
          {records.map((r, i) => (
            <Tr key={i}>
              <Td>{new Date(r.date).toLocaleDateString()}</Td>
              <Td>{(r as unknown as { class_name?: string }).class_name ?? '—'}</Td>
              <Td><Badge variant={badgeMap[r.status] ?? 'gray'}>{r.status}</Badge></Td>
            </Tr>
          ))}
          {records.length === 0 && <Tr><Td colSpan={3} className="text-center text-gray-400 py-8">No attendance records</Td></Tr>}
        </Tbody>
      </Table>
    </div>
  );
}

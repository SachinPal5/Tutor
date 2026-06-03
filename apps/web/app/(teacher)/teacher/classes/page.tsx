'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import type { Class } from '@/types';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { PageSpinner } from '@/components/ui/Spinner';

export default function TeacherClassesPage() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // GET /classes filters server-side by teacher_assignments for teacher role
    api.get('/classes?limit=100')
      .then((r) => setClasses(r.data.data ?? r.data))
      .catch(() => setClasses([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageSpinner />;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Classes</h1>
      <Table>
        <Thead>
          <Tr>
            <Th>Name</Th><Th>Grade</Th><Th>Section</Th>
            <Th>Medium</Th><Th>Students</Th><Th>Status</Th><Th></Th>
          </Tr>
        </Thead>
        <Tbody>
          {classes.map((c) => (
            <Tr key={c.id}>
              <Td className="font-medium">{c.name}</Td>
              <Td>{c.grade ?? '—'}</Td>
              <Td>{c.section ?? '—'}</Td>
              <Td>{c.medium ?? '—'}</Td>
              <Td>{c.student_count ?? 0}</Td>
              <Td><Badge variant={c.is_active ? 'green' : 'red'}>{c.is_active ? 'Active' : 'Inactive'}</Badge></Td>
              <Td>
                <Link href={`/teacher/classes/${c.id}`}>
                  <Button variant="ghost" size="sm">View</Button>
                </Link>
              </Td>
            </Tr>
          ))}
          {classes.length === 0 && (
            <Tr><Td colSpan={7} className="text-center text-gray-400 py-8">No classes assigned yet</Td></Tr>
          )}
        </Tbody>
      </Table>
    </div>
  );
}

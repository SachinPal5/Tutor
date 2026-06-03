'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import type { Lecture } from '@/types';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { PageSpinner } from '@/components/ui/Spinner';

export default function StudentLecturesPage() {
  const [lectures, setLectures] = useState<Lecture[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/lectures?limit=100').then((r) => setLectures(r.data.data ?? r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageSpinner />;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Lectures</h1>
      <Table>
        <Thead><Tr><Th>Title</Th><Th>Duration</Th><Th>Access</Th><Th>Actions</Th></Tr></Thead>
        <Tbody>
          {lectures.map((l) => (
            <Tr key={l.id}>
              <Td className="font-medium">{l.title}</Td>
              <Td>{l.duration_minutes ? `${l.duration_minutes} min` : '—'}</Td>
              <Td><Badge variant={l.is_free ? 'green' : 'indigo'}>{l.is_free ? 'Free' : 'Enrolled'}</Badge></Td>
              <Td>
                <Link href={`/student/lectures/${l.id}`}><Button variant="ghost" size="sm">Watch</Button></Link>
              </Td>
            </Tr>
          ))}
          {lectures.length === 0 && <Tr><Td colSpan={4} className="text-center text-gray-400 py-8">No lectures available</Td></Tr>}
        </Tbody>
      </Table>
    </div>
  );
}

'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import type { Admission } from '@/types';
import { Select } from '@/components/ui/Select';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Pagination } from '@/components/ui/Pagination';
import { PageSpinner } from '@/components/ui/Spinner';
import { Button } from '@/components/ui/Button';

const statusOptions = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'waitlisted', label: 'Waitlisted' },
];

const badgeMap: Record<string, 'yellow' | 'green' | 'red' | 'blue' | 'gray'> = {
  pending: 'yellow', approved: 'green', rejected: 'red', waitlisted: 'blue',
};

export default function AdminAdmissionsPage() {
  const [admissions, setAdmissions] = useState<Admission[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get('/admissions', { params: { page, limit: 20, status: status || undefined } })
      .then((r) => { setAdmissions(r.data.data ?? r.data); setTotal(r.data.total ?? r.data.length); })
      .finally(() => setLoading(false));
  }, [page, status]);

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Admissions</h1>
      </div>
      <div className="mb-4 w-40">
        <Select options={statusOptions} value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }} />
      </div>
      {loading ? <PageSpinner /> : (
        <>
          <Table>
            <Thead>
              <Tr><Th>Name</Th><Th>Email</Th><Th>Class</Th><Th>Status</Th><Th>Date</Th><Th>Actions</Th></Tr>
            </Thead>
            <Tbody>
              {admissions.map((a) => (
                <Tr key={a.id}>
                  <Td className="font-medium">{a.student_name}</Td>
                  <Td>{a.email}</Td>
                  <Td>{a.class_applying ?? '—'}</Td>
                  <Td><Badge variant={badgeMap[a.status] ?? 'gray'}>{a.status}</Badge></Td>
                  <Td>{new Date(a.created_at).toLocaleDateString()}</Td>
                  <Td>
                    <Link href={`/admin/admissions/${a.id}`}><Button variant="ghost" size="sm">Review</Button></Link>
                  </Td>
                </Tr>
              ))}
              {admissions.length === 0 && <Tr><Td colSpan={6} className="text-center text-gray-400 py-8">No admissions</Td></Tr>}
            </Tbody>
          </Table>
          <Pagination page={page} total={total} limit={20} onChange={setPage} />
        </>
      )}
    </div>
  );
}

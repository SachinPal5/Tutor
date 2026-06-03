'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { useFees } from '@/hooks/useFees';
import api from '@/lib/api';
import type { Class } from '@/types';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Pagination } from '@/components/ui/Pagination';
import { PageSpinner } from '@/components/ui/Spinner';

const statusOptions = [
  { value: '', label: 'All Status' },
  { value: 'pending', label: 'Pending' },
  { value: 'partial', label: 'Partial' },
  { value: 'paid', label: 'Paid' },
  { value: 'overdue', label: 'Overdue' },
];

const badgeMap: Record<string, 'yellow' | 'blue' | 'green' | 'red' | 'gray'> = {
  pending: 'yellow', partial: 'blue', paid: 'green', overdue: 'red',
};

export default function FeesPage() {
  const [page, setPage] = useState(0);
  const [status, setStatus] = useState('');
  const [classId, setClassId] = useState('');
  const [classes, setClasses] = useState<Class[]>([]);

  useEffect(() => {
    api.get('/classes?limit=100').then((r) => setClasses(r.data.data ?? r.data));
  }, []);

  const { fees, total, loading } = useFees({
    page,
    limit: 20,
    status: status || undefined,
    class_id: classId || undefined,
  });

  const classOptions = [
    { value: '', label: 'All Classes' },
    ...classes.map((c) => ({ value: c.id, label: c.name })),
  ];

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Fees</h1>
        <Link href="/admin/fees/new"><Button size="sm"><Plus size={16} /> Add Fee</Button></Link>
      </div>
      <div className="flex gap-3 mb-4">
        <div className="w-48">
          <Select options={classOptions} value={classId} onChange={(e) => { setClassId(e.target.value); setPage(0); }} />
        </div>
        <div className="w-40">
          <Select options={statusOptions} value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }} />
        </div>
      </div>
      {loading ? <PageSpinner /> : (
        <>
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
                  <Td><Badge variant={badgeMap[f.status] ?? 'gray'}>{f.status}</Badge></Td>
                </Tr>
              ))}
              {fees.length === 0 && <Tr><Td colSpan={5} className="text-center text-gray-400 py-8">No fees found</Td></Tr>}
            </Tbody>
          </Table>
          <Pagination page={page} total={total} limit={20} onChange={setPage} />
        </>
      )}
    </div>
  );
}

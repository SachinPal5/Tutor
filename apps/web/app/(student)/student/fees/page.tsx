'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import type { Fee } from '@/types';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { PageSpinner } from '@/components/ui/Spinner';

const badgeMap: Record<string, 'yellow' | 'blue' | 'green' | 'red' | 'gray'> = {
  pending: 'yellow', partial: 'blue', paid: 'green', overdue: 'red',
};

export default function StudentFeesPage() {
  const [fees, setFees] = useState<Fee[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/fees/my').then((r) => setFees(r.data.data ?? r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageSpinner />;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Fees</h1>
      <Table>
        <Thead><Tr><Th>Type</Th><Th>Amount</Th><Th>Due Date</Th><Th>Status</Th></Tr></Thead>
        <Tbody>
          {fees.map((f) => (
            <Tr key={f.id}>
              <Td className="font-medium capitalize">{f.fee_type}</Td>
              <Td>₹{f.amount}</Td>
              <Td>{new Date(f.due_date).toLocaleDateString()}</Td>
              <Td><Badge variant={badgeMap[f.status] ?? 'gray'}>{f.status}</Badge></Td>
            </Tr>
          ))}
          {fees.length === 0 && <Tr><Td colSpan={4} className="text-center text-gray-400 py-8">No fees</Td></Tr>}
        </Tbody>
      </Table>
    </div>
  );
}

'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import api from '@/lib/api';
import type { Payment } from '@/types';
import { Button } from '@/components/ui/Button';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { Pagination } from '@/components/ui/Pagination';
import { PageSpinner } from '@/components/ui/Spinner';

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get('/payments', { params: { page, limit: 20 } })
      .then((r) => { setPayments(r.data.data ?? r.data); setTotal(r.data.total ?? r.data.length); })
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Payments</h1>
        <Link href="/admin/payments/new"><Button size="sm"><Plus size={16} /> Record Payment</Button></Link>
      </div>
      {loading ? <PageSpinner /> : (
        <>
          <Table>
            <Thead>
              <Tr><Th>Student</Th><Th>Amount</Th><Th>Method</Th><Th>Reference</Th><Th>Date</Th></Tr>
            </Thead>
            <Tbody>
              {payments.map((p) => (
                <Tr key={p.id}>
                  <Td className="font-medium">{p.student_name ?? '—'}</Td>
                  <Td>₹{p.amount}</Td>
                  <Td className="capitalize">{p.payment_method.replace('_', ' ')}</Td>
                  <Td>{p.reference_number ?? '—'}</Td>
                  <Td>{new Date(p.created_at).toLocaleDateString()}</Td>
                </Tr>
              ))}
              {payments.length === 0 && <Tr><Td colSpan={5} className="text-center text-gray-400 py-8">No payments</Td></Tr>}
            </Tbody>
          </Table>
          <Pagination page={page} total={total} limit={20} onChange={setPage} />
        </>
      )}
    </div>
  );
}

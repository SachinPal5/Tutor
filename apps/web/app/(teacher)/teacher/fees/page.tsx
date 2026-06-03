'use client';
import { useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { PageSpinner } from '@/components/ui/Spinner';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import type { Class } from '@/types';

interface Fee {
  id: string;
  student_name: string;
  class_name?: string;
  fee_type: string;
  amount: number;
  due_date: string;
  status: 'pending' | 'partial' | 'paid' | 'overdue';
}

const statusVariant: Record<string, 'green' | 'red' | 'yellow' | 'gray'> = {
  paid: 'green', overdue: 'red', partial: 'yellow', pending: 'gray',
};

export default function TeacherFeesPage() {
  const [fees, setFees] = useState<Fee[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [classFilter, setClassFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    api.get('/classes?limit=100').then((r) => setClasses(r.data.data ?? r.data)).catch(() => {});
  }, []);

  const load = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ limit: '200' });
    if (classFilter) params.set('class_id', classFilter);
    if (statusFilter) params.set('status', statusFilter);
    api.get(`/fees/teacher?${params}`)
      .then((r) => setFees(r.data.data ?? r.data))
      .catch(() => setFees([]))
      .finally(() => setLoading(false));
  }, [classFilter, statusFilter]);

  useEffect(() => { load(); }, [load]);

  const total = fees.reduce((s, f) => s + Number(f.amount), 0);
  const pending = fees.filter((f) => f.status !== 'paid').reduce((s, f) => s + Number(f.amount), 0);

  if (loading) return <PageSpinner />;

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Class Fees</h1>
        <p className="text-sm text-gray-500 mt-1">
          Fees for students in your assigned classes only
        </p>
      </div>

      {/* Summary */}
      <div className="flex gap-4 mb-6">
        <div className="bg-gray-50 rounded-xl px-5 py-3 border border-gray-200">
          <p className="text-xs text-gray-500">Total</p>
          <p className="text-xl font-bold text-gray-900">₹{total.toLocaleString()}</p>
        </div>
        <div className="bg-red-50 rounded-xl px-5 py-3 border border-red-100">
          <p className="text-xs text-red-500">Pending</p>
          <p className="text-xl font-bold text-red-700">₹{pending.toLocaleString()}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-5 flex-wrap">
        <select
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
        >
          <option value="">All My Classes</option>
          {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="partial">Partial</option>
          <option value="paid">Paid</option>
          <option value="overdue">Overdue</option>
        </select>
      </div>

      <Table>
        <Thead>
          <Tr>
            <Th>Student</Th>
            <Th>Class</Th>
            <Th>Fee Type</Th>
            <Th>Amount</Th>
            <Th>Due Date</Th>
            <Th>Status</Th>
          </Tr>
        </Thead>
        <Tbody>
          {fees.map((f) => (
            <Tr key={f.id}>
              <Td className="font-medium">{f.student_name}</Td>
              <Td>{f.class_name ?? '—'}</Td>
              <Td>{f.fee_type}</Td>
              <Td>₹{Number(f.amount).toLocaleString()}</Td>
              <Td>{new Date(f.due_date).toLocaleDateString()}</Td>
              <Td><Badge variant={statusVariant[f.status] ?? 'gray'}>{f.status}</Badge></Td>
            </Tr>
          ))}
          {fees.length === 0 && (
            <Tr>
              <Td colSpan={6} className="text-center text-gray-400 py-10">
                No fees found for your classes
              </Td>
            </Tr>
          )}
        </Tbody>
      </Table>
    </div>
  );
}

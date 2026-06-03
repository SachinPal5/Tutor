'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import type { Admission } from '@/types';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import StatusBadge from '@/components/features/shared/StatusBadge';
import api from '@/lib/api';

const statusOptions = [
  { value: 'pending', label: 'Pending' }, { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' }, { value: 'waitlisted', label: 'Waitlisted' },
];

interface Props { admissions: Admission[]; onUpdate?: () => void; }

export default function AdmissionTable({ admissions, onUpdate }: Props) {
  const [updating, setUpdating] = useState<string | null>(null);

  async function updateStatus(id: string, status: string) {
    setUpdating(id);
    try {
      await api.patch(`/admissions/${id}`, { status });
      toast.success('Status updated'); onUpdate?.();
    } catch { toast.error('Update failed'); }
    finally { setUpdating(null); }
  }

  return (
    <Table>
      <Thead>
        <Tr><Th>Name</Th><Th>Email</Th><Th>Phone</Th><Th>Class</Th><Th>Status</Th><Th>Applied</Th><Th>Update</Th></Tr>
      </Thead>
      <Tbody>
        {admissions.map((a) => (
          <Tr key={a.id}>
            <Td className="font-medium">{a.student_name}</Td>
            <Td>{a.email}</Td>
            <Td>{a.phone ?? '—'}</Td>
            <Td>{a.class_applying ?? '—'}</Td>
            <Td><StatusBadge status={a.status} /></Td>
            <Td className="text-gray-500 text-xs">{new Date(a.created_at).toLocaleDateString()}</Td>
            <Td>
              <div className="flex items-center gap-2">
                <Select
                  options={statusOptions}
                  value={a.status}
                  onChange={(e) => updateStatus(a.id, e.target.value)}
                  className="text-xs py-1"
                  disabled={updating === a.id}
                />
              </div>
            </Td>
          </Tr>
        ))}
        {admissions.length === 0 && (
          <Tr><Td colSpan={7} className="text-center text-gray-400 py-8">No admissions found</Td></Tr>
        )}
      </Tbody>
    </Table>
  );
}

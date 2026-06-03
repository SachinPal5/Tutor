'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Plus, Search } from 'lucide-react';
import { toast } from 'sonner';
import { useTeachers } from '@/hooks/useTeachers';
import api from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Pagination } from '@/components/ui/Pagination';
import { PageSpinner } from '@/components/ui/Spinner';

export default function TeachersPage() {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const { teachers, total, loading, refetch } = useTeachers({ page, limit: 20, search });

  async function deleteTeacher(id: string) {
    if (!confirm('Delete this teacher?')) return;
    try {
      await api.delete(`/teachers/${id}`);
      toast.success('Teacher deleted');
      refetch();
    } catch {
      toast.error('Failed to delete teacher');
    }
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Teachers</h1>
        <Link href="/admin/teachers/new">
          <Button size="sm"><Plus size={16} /> Add Teacher</Button>
        </Link>
      </div>
      <div className="mb-4 max-w-xs">
        <Input
          placeholder="Search teachers..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(0); }}
        />
      </div>
      {loading ? <PageSpinner /> : (
        <>
          <Table>
            <Thead>
              <Tr>
                <Th>Name</Th>
                <Th>Email</Th>
                <Th>Subject</Th>
                <Th>Status</Th>
                <Th>Actions</Th>
              </Tr>
            </Thead>
            <Tbody>
              {teachers.map((t) => (
                <Tr key={t.id}>
                  <Td className="font-medium">{t.full_name}</Td>
                  <Td>{t.email}</Td>
                  <Td>{t.subject}</Td>
                  <Td>
                    <Badge variant={t.is_active ? 'green' : 'red'}>
                      {t.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </Td>
                  <Td>
                    <div className="flex gap-2">
                      <Link href={`/admin/teachers/${t.id}`}>
                        <Button variant="ghost" size="sm">View</Button>
                      </Link>
                      <Button variant="danger" size="sm" onClick={() => deleteTeacher(t.id)}>Delete</Button>
                    </div>
                  </Td>
                </Tr>
              ))}
              {teachers.length === 0 && (
                <Tr><Td colSpan={5} className="text-center text-gray-400 py-8">No teachers found</Td></Tr>
              )}
            </Tbody>
          </Table>
          <Pagination page={page} total={total} limit={20} onChange={setPage} />
        </>
      )}
    </div>
  );
}

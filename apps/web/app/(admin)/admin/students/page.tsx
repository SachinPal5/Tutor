'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useStudents } from '@/hooks/useStudents';
import api from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Pagination } from '@/components/ui/Pagination';
import { PageSpinner } from '@/components/ui/Spinner';

export default function StudentsPage() {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const { students, total, loading, refetch } = useStudents({ page, limit: 20, search });

  async function deleteStudent(id: string) {
    if (!confirm('Delete this student?')) return;
    try {
      await api.delete(`/students/${id}`);
      toast.success('Student deleted');
      refetch();
    } catch {
      toast.error('Failed to delete');
    }
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Students</h1>
        <Link href="/admin/students/new">
          <Button size="sm"><Plus size={16} /> Add Student</Button>
        </Link>
      </div>
      <div className="mb-4 max-w-xs">
        <Input placeholder="Search..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} />
      </div>
      {loading ? <PageSpinner /> : (
        <>
          <Table>
            <Thead>
              <Tr><Th>Name</Th><Th>Email</Th><Th>Board</Th><Th>Status</Th><Th>Actions</Th></Tr>
            </Thead>
            <Tbody>
              {students.map((s) => (
                <Tr key={s.id}>
                  <Td className="font-medium">{s.full_name}</Td>
                  <Td>{s.email}</Td>
                  <Td>{s.board ?? '—'}</Td>
                  <Td><Badge variant={s.is_active ? 'green' : 'red'}>{s.is_active ? 'Active' : 'Inactive'}</Badge></Td>
                  <Td>
                    <div className="flex gap-2">
                      <Link href={`/admin/students/${s.id}`}><Button variant="ghost" size="sm">View</Button></Link>
                      <Button variant="danger" size="sm" onClick={() => deleteStudent(s.id)}>Delete</Button>
                    </div>
                  </Td>
                </Tr>
              ))}
              {students.length === 0 && <Tr><Td colSpan={5} className="text-center text-gray-400 py-8">No students found</Td></Tr>}
            </Tbody>
          </Table>
          <Pagination page={page} total={total} limit={20} onChange={setPage} />
        </>
      )}
    </div>
  );
}

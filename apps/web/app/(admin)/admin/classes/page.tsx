'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useClasses } from '@/hooks/useClasses';
import api from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Pagination } from '@/components/ui/Pagination';
import { PageSpinner } from '@/components/ui/Spinner';

export default function ClassesPage() {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const { classes, total, loading, refetch } = useClasses({ page, limit: 20, search });

  async function deleteClass(id: string) {
    if (!confirm('Delete this class?')) return;
    try {
      await api.delete(`/classes/${id}`);
      toast.success('Class deleted');
      refetch();
    } catch {
      toast.error('Failed to delete');
    }
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Classes</h1>
        <Link href="/admin/classes/new"><Button size="sm"><Plus size={16} /> Add Class</Button></Link>
      </div>
      <div className="mb-4 max-w-xs">
        <Input placeholder="Search..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} />
      </div>
      {loading ? <PageSpinner /> : (
        <>
          <Table>
            <Thead>
              <Tr><Th>Name</Th><Th>Grade</Th><Th>Section</Th><Th>Academic Year</Th><Th>Status</Th><Th>Actions</Th></Tr>
            </Thead>
            <Tbody>
              {classes.map((c) => (
                <Tr key={c.id}>
                  <Td className="font-medium">{c.name}</Td>
                  <Td>{c.grade ?? '—'}</Td>
                  <Td>{c.section ?? '—'}</Td>
                  <Td>{c.academic_year ?? '—'}</Td>
                  <Td><Badge variant={c.is_active ? 'green' : 'red'}>{c.is_active ? 'Active' : 'Inactive'}</Badge></Td>
                  <Td>
                    <div className="flex gap-2">
                      <Link href={`/admin/classes/${c.id}`}><Button variant="ghost" size="sm">View</Button></Link>
                      <Button variant="danger" size="sm" onClick={() => deleteClass(c.id)}>Delete</Button>
                    </div>
                  </Td>
                </Tr>
              ))}
              {classes.length === 0 && <Tr><Td colSpan={6} className="text-center text-gray-400 py-8">No classes found</Td></Tr>}
            </Tbody>
          </Table>
          <Pagination page={page} total={total} limit={20} onChange={setPage} />
        </>
      )}
    </div>
  );
}

'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useCourses } from '@/hooks/useCourses';
import api from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Pagination } from '@/components/ui/Pagination';
import { PageSpinner } from '@/components/ui/Spinner';

export default function CoursesPage() {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const { courses, total, loading, refetch } = useCourses({ page, limit: 20, search });

  async function publishCourse(id: string) {
    try {
      await api.patch(`/courses/${id}/publish`);
      toast.success('Course published');
      refetch();
    } catch { toast.error('Failed to publish'); }
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Courses</h1>
        <Link href="/admin/courses/new"><Button size="sm"><Plus size={16} /> Add Course</Button></Link>
      </div>
      <div className="mb-4 max-w-xs">
        <Input placeholder="Search..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} />
      </div>
      {loading ? <PageSpinner /> : (
        <>
          <Table>
            <Thead>
              <Tr><Th>Title</Th><Th>Subject</Th><Th>Price</Th><Th>Status</Th><Th>Actions</Th></Tr>
            </Thead>
            <Tbody>
              {courses.map((c) => (
                <Tr key={c.id}>
                  <Td className="font-medium">{c.title}</Td>
                  <Td>{c.subject ?? '—'}</Td>
                  <Td>{c.price != null ? `₹${c.price}` : 'Free'}</Td>
                  <Td><Badge variant={c.is_published ? 'green' : 'yellow'}>{c.is_published ? 'Published' : 'Draft'}</Badge></Td>
                  <Td>
                    <div className="flex gap-2">
                      <Link href={`/admin/courses/${c.id}`}><Button variant="ghost" size="sm">Edit</Button></Link>
                      {!c.is_published && <Button size="sm" onClick={() => publishCourse(c.id)}>Publish</Button>}
                    </div>
                  </Td>
                </Tr>
              ))}
              {courses.length === 0 && <Tr><Td colSpan={5} className="text-center text-gray-400 py-8">No courses found</Td></Tr>}
            </Tbody>
          </Table>
          <Pagination page={page} total={total} limit={20} onChange={setPage} />
        </>
      )}
    </div>
  );
}

import Link from 'next/link';
import type { Teacher } from '@/types';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface Props {
  teachers: Teacher[];
  onDelete?: (id: string) => void;
  basePath?: string;
}

export default function TeacherTable({ teachers, onDelete, basePath = '/admin/teachers' }: Props) {
  return (
    <Table>
      <Thead>
        <Tr><Th>Name</Th><Th>Email</Th><Th>Subject</Th><Th>Qualification</Th><Th>Status</Th><Th>Actions</Th></Tr>
      </Thead>
      <Tbody>
        {teachers.map((t) => (
          <Tr key={t.id}>
            <Td className="font-medium">{t.full_name}</Td>
            <Td>{t.email}</Td>
            <Td>{t.subject ?? '—'}</Td>
            <Td className="text-gray-500">{t.qualification ?? '—'}</Td>
            <Td><Badge variant={t.is_active ? 'green' : 'red'}>{t.is_active ? 'Active' : 'Inactive'}</Badge></Td>
            <Td>
              <div className="flex gap-2">
                <Link href={`${basePath}/${t.id}`}><Button variant="ghost" size="sm">View</Button></Link>
                {onDelete && (
                  <Button variant="danger" size="sm" onClick={() => { if (confirm('Delete this teacher?')) onDelete(t.id); }}>Delete</Button>
                )}
              </div>
            </Td>
          </Tr>
        ))}
        {teachers.length === 0 && (
          <Tr><Td colSpan={6} className="text-center text-gray-400 py-8">No teachers found</Td></Tr>
        )}
      </Tbody>
    </Table>
  );
}

import Link from 'next/link';
import type { Student } from '@/types';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface Props {
  students: Student[];
  onDelete?: (id: string) => void;
  basePath?: string;
}

export default function StudentTable({ students, onDelete, basePath = '/admin/students' }: Props) {
  return (
    <Table>
      <Thead>
        <Tr>
          <Th>Name</Th><Th>Email</Th><Th>Roll No.</Th><Th>Board</Th><Th>Status</Th><Th>Actions</Th>
        </Tr>
      </Thead>
      <Tbody>
        {students.map((s) => (
          <Tr key={s.id}>
            <Td className="font-medium">{s.full_name}</Td>
            <Td>{s.email}</Td>
            <Td className="text-gray-500 text-xs">{s.roll_number ?? '—'}</Td>
            <Td>{s.board ?? '—'}</Td>
            <Td>
              <Badge variant={s.is_active ? 'green' : 'red'}>{s.is_active ? 'Active' : 'Inactive'}</Badge>
            </Td>
            <Td>
              <div className="flex gap-2">
                <Link href={`${basePath}/${s.id}`}><Button variant="ghost" size="sm">View</Button></Link>
                {onDelete && (
                  <Button variant="danger" size="sm" onClick={() => { if (confirm('Delete this student?')) onDelete(s.id); }}>Delete</Button>
                )}
              </div>
            </Td>
          </Tr>
        ))}
        {students.length === 0 && (
          <Tr><Td colSpan={6} className="text-center text-gray-400 py-8">No students found</Td></Tr>
        )}
      </Tbody>
    </Table>
  );
}

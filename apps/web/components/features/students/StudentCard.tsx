import Link from 'next/link';
import { User, Phone, School } from 'lucide-react';
import type { Student } from '@/types';
import { Card, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';

interface Props {
  student: Student;
  basePath?: string;
  onDelete?: (id: string) => void;
}

export default function StudentCard({ student, basePath = '/admin/students', onDelete }: Props) {
  return (
    <Card>
      <CardBody className="flex items-start gap-4">
        <Avatar src={student.avatar_url} name={student.full_name ?? 'S'} size="md" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <p className="font-semibold text-gray-900 truncate">{student.full_name}</p>
            <Badge variant={student.is_active ? 'green' : 'red'} className="shrink-0">
              {student.is_active ? 'Active' : 'Inactive'}
            </Badge>
          </div>
          <p className="text-xs text-gray-500 flex items-center gap-1"><User size={11} /> {student.email}</p>
          {student.phone && <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5"><Phone size={11} /> {student.phone}</p>}
          {student.school_name && <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5"><School size={11} /> {student.school_name} {student.board ? `· ${student.board}` : ''}</p>}
        </div>
        <div className="flex flex-col gap-1 shrink-0">
          <Link href={`${basePath}/${student.id}`}><Button variant="ghost" size="sm">View</Button></Link>
          {onDelete && (
            <Button variant="danger" size="sm" onClick={() => { if (confirm('Delete this student?')) onDelete(student.id); }}>Delete</Button>
          )}
        </div>
      </CardBody>
    </Card>
  );
}

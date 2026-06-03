import Link from 'next/link';
import { BookOpen, Phone } from 'lucide-react';
import type { Teacher } from '@/types';
import { Card, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';

interface Props {
  teacher: Teacher;
  basePath?: string;
  onDelete?: (id: string) => void;
}

export default function TeacherCard({ teacher, basePath = '/admin/teachers', onDelete }: Props) {
  return (
    <Card>
      <CardBody className="flex items-start gap-4">
        <Avatar src={teacher.avatar_url} name={teacher.full_name ?? 'T'} size="md" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <p className="font-semibold text-gray-900 truncate">{teacher.full_name}</p>
            <Badge variant={teacher.is_active ? 'green' : 'red'} className="shrink-0">
              {teacher.is_active ? 'Active' : 'Inactive'}
            </Badge>
          </div>
          <p className="text-xs text-gray-500">{teacher.email}</p>
          {teacher.subject && <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5"><BookOpen size={11} /> {teacher.subject}</p>}
          {teacher.phone && <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5"><Phone size={11} /> {teacher.phone}</p>}
        </div>
        <div className="flex flex-col gap-1 shrink-0">
          <Link href={`${basePath}/${teacher.id}`}><Button variant="ghost" size="sm">View</Button></Link>
          {onDelete && (
            <Button variant="danger" size="sm" onClick={() => { if (confirm('Delete this teacher?')) onDelete(teacher.id); }}>Delete</Button>
          )}
        </div>
      </CardBody>
    </Card>
  );
}

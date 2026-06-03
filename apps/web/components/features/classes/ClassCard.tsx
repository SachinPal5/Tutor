import Link from 'next/link';
import { Users, GraduationCap } from 'lucide-react';
import type { Class } from '@/types';
import { Card, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface Props {
  cls: Class;
  basePath?: string;
  onDelete?: (id: string) => void;
}

export default function ClassCard({ cls, basePath = '/admin/classes', onDelete }: Props) {
  return (
    <Card>
      <CardBody>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <p className="font-semibold text-gray-900">{cls.name}</p>
              <Badge variant={cls.is_active ? 'green' : 'red'}>{cls.is_active ? 'Active' : 'Inactive'}</Badge>
            </div>
            <div className="flex items-center gap-4 text-xs text-gray-500 mt-1">
              {cls.grade && <span>Grade {cls.grade}{cls.section ? ` · Sec ${cls.section}` : ''}</span>}
              {cls.academic_year && <span>{cls.academic_year}</span>}
              {cls.medium && <span>{cls.medium}</span>}
            </div>
            <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
              <span className="flex items-center gap-1"><Users size={12} /> {cls.student_count ?? 0} students</span>
              <span className="flex items-center gap-1"><GraduationCap size={12} /> {cls.teacher_count ?? 0} teachers</span>
            </div>
          </div>
          <div className="flex gap-2 shrink-0">
            <Link href={`${basePath}/${cls.id}`}><Button variant="ghost" size="sm">View</Button></Link>
            {onDelete && (
              <Button variant="danger" size="sm" onClick={() => { if (confirm('Delete this class?')) onDelete(cls.id); }}>Delete</Button>
            )}
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

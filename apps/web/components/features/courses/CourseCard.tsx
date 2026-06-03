import Link from 'next/link';
import { BookOpen, IndianRupee } from 'lucide-react';
import type { Course } from '@/types';
import { Card, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface Props { course: Course; basePath?: string; onDelete?: (id: string) => void; }

export default function CourseCard({ course, basePath = '/admin/courses', onDelete }: Props) {
  return (
    <Card>
      <CardBody>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <BookOpen size={16} className="text-indigo-600 shrink-0" />
              <p className="font-semibold text-gray-900 truncate">{course.title}</p>
              <Badge variant={course.is_published ? 'green' : 'gray'}>{course.is_published ? 'Published' : 'Draft'}</Badge>
            </div>
            {course.description && <p className="text-xs text-gray-500 line-clamp-2">{course.description}</p>}
            <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
              {course.subject && <span>{course.subject}</span>}
              {course.price !== undefined && (
                <span className="flex items-center gap-0.5"><IndianRupee size={11} />{course.price === 0 ? 'Free' : course.price.toLocaleString()}</span>
              )}
            </div>
          </div>
          <div className="flex gap-2 shrink-0">
            <Link href={`${basePath}/${course.id}`}><Button variant="ghost" size="sm">Edit</Button></Link>
            {onDelete && <Button variant="danger" size="sm" onClick={() => { if (confirm('Delete?')) onDelete(course.id); }}>Delete</Button>}
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

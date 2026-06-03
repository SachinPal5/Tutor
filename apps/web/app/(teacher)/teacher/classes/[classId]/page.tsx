'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import type { Class } from '@/types';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { PageSpinner } from '@/components/ui/Spinner';

export default function TeacherClassDetailPage() {
  const { classId } = useParams<{ classId: string }>();
  const [cls, setCls] = useState<Class | null>(null);

  useEffect(() => {
    api.get(`/classes/${classId}`).then((r) => setCls(r.data)).catch(() => toast.error('Class not found'));
  }, [classId]);

  if (!cls) return <PageSpinner />;

  return (
    <div className="p-6 max-w-xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/teacher/classes"><Button variant="ghost" size="sm"><ArrowLeft size={16} /> Back</Button></Link>
        <h1 className="text-2xl font-bold text-gray-900">{cls.name}</h1>
      </div>
      <Card className="mb-4">
        <CardHeader><h2 className="font-semibold">Class Details</h2></CardHeader>
        <CardBody className="space-y-2 text-sm text-gray-700">
          <p><span className="font-medium">Grade:</span> {cls.grade ?? '—'}</p>
          <p><span className="font-medium">Section:</span> {cls.section ?? '—'}</p>
          <p><span className="font-medium">Academic Year:</span> {cls.academic_year ?? '—'}</p>
          {cls.description && <p><span className="font-medium">Description:</span> {cls.description}</p>}
        </CardBody>
      </Card>
      <div className="flex gap-3">
        <Link href={`/teacher/classes/${classId}/attendance`}>
          <Button variant="secondary">Mark Attendance</Button>
        </Link>
        <Link href={`/teacher/classes/${classId}/materials`}>
          <Button variant="secondary">Materials</Button>
        </Link>
      </div>
    </div>
  );
}

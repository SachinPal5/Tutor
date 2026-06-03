'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import type { Course } from '@/types';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { PageSpinner } from '@/components/ui/Spinner';

export default function StudentCourseDetailPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const [course, setCourse] = useState<Course | null>(null);

  useEffect(() => {
    api.get(`/courses/${courseId}`).then((r) => setCourse(r.data)).catch(() => toast.error('Not found'));
  }, [courseId]);

  if (!course) return <PageSpinner />;

  return (
    <div className="p-6 max-w-xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/student/courses"><Button variant="ghost" size="sm"><ArrowLeft size={16} /> Back</Button></Link>
        <h1 className="text-2xl font-bold text-gray-900">{course.title}</h1>
      </div>
      <Card>
        <CardHeader><h2 className="font-semibold">Course Details</h2></CardHeader>
        <CardBody className="space-y-2 text-sm text-gray-700">
          {course.subject && <p><span className="font-medium">Subject:</span> {course.subject}</p>}
          <p><span className="font-medium">Price:</span> {course.price ? `₹${course.price}` : 'Free'}</p>
          {course.description && <p><span className="font-medium">Description:</span> {course.description}</p>}
        </CardBody>
      </Card>
    </div>
  );
}

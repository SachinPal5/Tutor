'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import api from '@/lib/api';
import type { Course } from '@/types';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { PageSpinner } from '@/components/ui/Spinner';

const schema = z.object({
  title: z.string().min(2),
  subject: z.string().optional(),
  description: z.string().optional(),
  price: z.number().min(0).optional(),
});
type FormData = z.infer<typeof schema>;

export default function CourseDetailPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    api.get(`/courses/${courseId}`).then((r) => { setCourse(r.data); reset(r.data); })
      .catch(() => toast.error('Course not found'));
  }, [courseId, reset]);

  async function onSubmit(data: FormData) {
    try {
      await api.patch(`/courses/${courseId}`, data);
      toast.success('Course updated');
    } catch { toast.error('Update failed'); }
  }

  if (!course) return <PageSpinner />;

  return (
    <div className="p-6 max-w-xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/courses"><Button variant="ghost" size="sm"><ArrowLeft size={16} /> Back</Button></Link>
        <h1 className="text-2xl font-bold text-gray-900">{course.title}</h1>
      </div>
      <Card>
        <CardHeader><h2 className="font-semibold text-gray-800">Edit Course</h2></CardHeader>
        <CardBody>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Title" {...register('title')} />
            <Input label="Subject" {...register('subject')} />
            <Input label="Price (₹)" type="number" {...register('price', { valueAsNumber: true })} />
            <Textarea label="Description" {...register('description')} />
            <Button type="submit" loading={isSubmitting}>Save Changes</Button>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}

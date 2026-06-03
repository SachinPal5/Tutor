'use client';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import api from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import type { Teacher } from '@/types';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { PageSpinner } from '@/components/ui/Spinner';

const schema = z.object({
  full_name: z.string().min(2),
  phone: z.string().optional(),
  qualification: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

export default function TeacherProfilePage() {
  const { user } = useAuth();
  const [teacher, setTeacher] = useState<Teacher | null>(null);
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    api.get('/teachers/me').then((r) => {
      setTeacher(r.data);
      reset({ full_name: r.data.full_name, phone: r.data.phone, qualification: r.data.qualification });
    }).catch(() => {});
  }, [reset]);

  async function onSubmit(data: FormData) {
    if (!teacher) return;
    try {
      await api.patch(`/teachers/${teacher.id}`, data);
      toast.success('Profile updated');
    } catch { toast.error('Update failed'); }
  }

  if (!teacher) return <PageSpinner />;

  return (
    <div className="p-6 max-w-xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Profile</h1>
      <Card>
        <CardHeader><h2 className="font-semibold">Edit Profile</h2></CardHeader>
        <CardBody>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Full Name" {...register('full_name')} />
            <Input label="Phone" {...register('phone')} />
            <Input label="Qualification" {...register('qualification')} />
            <p className="text-sm text-gray-500">Subject: {teacher.subject}</p>
            <Button type="submit" loading={isSubmitting}>Save Changes</Button>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}

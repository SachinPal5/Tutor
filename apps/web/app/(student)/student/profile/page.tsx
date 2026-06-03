'use client';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import api from '@/lib/api';
import type { Student } from '@/types';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { PageSpinner } from '@/components/ui/Spinner';

const schema = z.object({
  phone: z.string().optional(),
  guardian_name: z.string().optional(),
  guardian_phone: z.string().optional(),
  address: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

export default function StudentProfilePage() {
  const [student, setStudent] = useState<Student | null>(null);
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    api.get('/students/me').then((r) => {
      setStudent(r.data);
      reset({ phone: r.data.phone, guardian_name: r.data.guardian_name, guardian_phone: r.data.guardian_phone, address: r.data.address });
    }).catch(() => {});
  }, [reset]);

  async function onSubmit(data: FormData) {
    if (!student) return;
    try {
      await api.patch('/students/me', data);
      toast.success('Profile updated');
    } catch { toast.error('Update failed'); }
  }

  if (!student) return <PageSpinner />;

  return (
    <div className="p-6 max-w-xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Profile</h1>
      <Card>
        <CardHeader>
          <p className="font-semibold">{student.full_name}</p>
          <p className="text-sm text-gray-500">{student.email}</p>
        </CardHeader>
        <CardBody>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Phone" {...register('phone')} />
            <Input label="Guardian Name" {...register('guardian_name')} />
            <Input label="Guardian Phone" {...register('guardian_phone')} />
            <Input label="Address" {...register('address')} />
            <Button type="submit" loading={isSubmitting}>Save Changes</Button>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}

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
import type { Student } from '@/types';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { PageSpinner } from '@/components/ui/Spinner';

const schema = z.object({
  full_name: z.string().min(2),
  phone: z.string().optional(),
  parent_name: z.string().optional(),
  parent_phone: z.string().optional(),
  address: z.string().optional(),
  school_name: z.string().optional(),
  board: z.enum(['CBSE', 'ICSE', 'SSC', 'GSEB', 'OTHER']).optional(),
  medium: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

const boardOptions = [
  { value: 'CBSE', label: 'CBSE' }, { value: 'ICSE', label: 'ICSE' },
  { value: 'SSC', label: 'SSC' }, { value: 'GSEB', label: 'GSEB' }, { value: 'OTHER', label: 'Other' },
];

export default function StudentDetailPage() {
  const { studentId } = useParams<{ studentId: string }>();
  const [student, setStudent] = useState<Student | null>(null);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    api.get(`/students/${studentId}`).then((r) => {
      setStudent(r.data);
      reset({
        full_name: r.data.full_name, phone: r.data.phone,
        parent_name: r.data.parent_name, parent_phone: r.data.parent_phone,
        address: r.data.address, school_name: r.data.school_name,
        board: r.data.board, medium: r.data.medium,
      });
    }).catch(() => toast.error('Student not found'));
  }, [studentId, reset]);

  async function onSubmit(data: FormData) {
    try {
      await api.patch(`/students/${studentId}`, data);
      toast.success('Student updated');
    } catch {
      toast.error('Update failed');
    }
  }

  if (!student) return <PageSpinner />;

  return (
    <div className="p-6 max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/students"><Button variant="ghost" size="sm"><ArrowLeft size={16} /> Back</Button></Link>
        <h1 className="text-2xl font-bold text-gray-900">{student.full_name}</h1>
      </div>
      <Card>
        <CardHeader><h2 className="font-semibold text-gray-800">Edit Student</h2></CardHeader>
        <CardBody>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input label="Full Name" error={errors.full_name?.message} {...register('full_name')} />
              <Input label="Phone" {...register('phone')} />
              <Input label="School Name" {...register('school_name')} />
              <Select label="Board" options={boardOptions} placeholder="Select board" {...register('board')} />
              <Input label="Medium" {...register('medium')} />
              <Input label="Parent Name" {...register('parent_name')} />
              <Input label="Parent Phone" {...register('parent_phone')} />
              <Input label="Address" {...register('address')} className="col-span-2" />
            </div>
            <Button type="submit" loading={isSubmitting}>Save Changes</Button>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}

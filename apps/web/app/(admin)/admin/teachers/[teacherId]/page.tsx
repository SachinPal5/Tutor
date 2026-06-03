'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import Link from 'next/link';
import { ArrowLeft, IndianRupee, CalendarCheck } from 'lucide-react';
import api from '@/lib/api';
import type { Teacher } from '@/types';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { PageSpinner } from '@/components/ui/Spinner';

const schema = z.object({
  full_name: z.string().min(2, 'Name required'),
  phone: z.string().optional(),
  subject_specialization: z.string().optional(),
  qualification: z.string().optional(),
  joining_date: z.string().optional(),
  salary: z.number().min(0).optional(),
});
type FormData = z.infer<typeof schema>;

export default function TeacherDetailPage() {
  const { teacherId } = useParams<{ teacherId: string }>();
  const [teacher, setTeacher] = useState<Teacher | null>(null);
  const [toggling, setToggling] = useState(false);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  function loadTeacher() {
    api.get(`/teachers/${teacherId}`).then((r) => {
      setTeacher(r.data);
      reset({
        full_name: r.data.full_name,
        phone: r.data.phone ?? '',
        subject_specialization: r.data.subject ?? '',
        qualification: r.data.qualification ?? '',
        joining_date: r.data.joining_date?.slice(0, 10) ?? '',
        salary: r.data.salary ?? undefined,
      });
    }).catch(() => toast.error('Teacher not found'));
  }

  useEffect(() => { loadTeacher(); }, [teacherId]);

  async function onSubmit(data: FormData) {
    try {
      await api.patch(`/teachers/${teacherId}`, data);
      toast.success('Teacher updated');
    } catch {
      toast.error('Update failed');
    }
  }

  async function toggleActive() {
    if (!teacher) return;
    setToggling(true);
    try {
      await api.patch(`/teachers/${teacherId}`, { is_active: !teacher.is_active });
      toast.success(teacher.is_active ? 'Teacher deactivated' : 'Teacher activated');
      loadTeacher();
    } catch {
      toast.error('Failed to update status');
    } finally {
      setToggling(false);
    }
  }

  if (!teacher) return <PageSpinner />;

  return (
    <div className="p-6 max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/teachers">
          <Button variant="ghost" size="sm"><ArrowLeft size={16} /> Back</Button>
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">{teacher.full_name}</h1>
        <Badge variant={teacher.is_active ? 'green' : 'red'}>
          {teacher.is_active ? 'Active' : 'Inactive'}
        </Badge>
      </div>

      <div className="flex gap-3 mb-6">
        <Link
          href={`/admin/teacher-salaries?teacher_id=${teacherId}`}
          className="flex items-center gap-2 px-4 py-2.5 bg-green-50 text-green-700 rounded-xl text-sm font-medium hover:bg-green-100 transition-colors"
        >
          <IndianRupee size={15} /> Salary Records
        </Link>
        <Link
          href={`/admin/teacher-attendance?teacher_id=${teacherId}`}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-50 text-blue-700 rounded-xl text-sm font-medium hover:bg-blue-100 transition-colors"
        >
          <CalendarCheck size={15} /> Attendance
        </Link>
        <Button
          variant={teacher.is_active ? 'danger' : 'secondary'}
          size="sm"
          loading={toggling}
          onClick={toggleActive}
        >
          {teacher.is_active ? 'Deactivate' : 'Activate'}
        </Button>
      </div>

      <Card>
        <CardHeader><h2 className="font-semibold text-gray-800">Edit Profile</h2></CardHeader>
        <CardBody>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input label="Full Name" error={errors.full_name?.message} {...register('full_name')} />
              <Input label="Phone" type="tel" {...register('phone')} />
              <Input label="Subject Specialization" {...register('subject_specialization')} />
              <Input label="Qualification" {...register('qualification')} />
              <Input label="Joining Date" type="date" {...register('joining_date')} />
              <Input label="Base Salary (₹)" type="number" min={0} {...register('salary', { valueAsNumber: true })} />
            </div>
            <Button type="submit" loading={isSubmitting}>Save Changes</Button>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}

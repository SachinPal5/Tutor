'use client';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { ArrowLeft, Info } from 'lucide-react';
import Link from 'next/link';
import api from '@/lib/api';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card, CardBody } from '@/components/ui/Card';

const schema = z.object({
  full_name: z.string().min(2, 'Name required'),
  email: z.string().email('Invalid email'),
  phone: z.string().min(10, 'Phone required'),
  subject_specialization: z.string().optional(),
  qualification: z.string().optional(),
  joining_date: z.string().optional(),
  salary: z.number().min(0).optional(),
});
type FormData = z.infer<typeof schema>;

export default function NewTeacherPage() {
  const router = useRouter();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { joining_date: new Date().toISOString().slice(0, 10) },
  });

  async function onSubmit(data: FormData) {
    try {
      await api.post('/teachers', data);
      toast.success('Teacher account created. They can log in with the default password.');
      router.push('/admin/teachers');
    } catch (err: unknown) {
      const res = (err as { response?: { data?: { error?: string; message?: string } } })?.response?.data;
      toast.error(res?.error ?? res?.message ?? 'Failed to create teacher');
    }
  }

  return (
    <div className="p-6 max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/teachers">
          <Button variant="ghost" size="sm"><ArrowLeft size={16} /> Back</Button>
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Add Teacher</h1>
      </div>

      <div className="flex items-start gap-2 bg-blue-50 border border-blue-200 text-blue-800 text-sm rounded-xl px-4 py-3 mb-5">
        <Info size={16} className="mt-0.5 shrink-0" />
        <span>
          The teacher account is created by admin. The teacher logs in directly using their email and the default password <strong>ChangeMe@123</strong>. Share these credentials with them and ask them to change the password on first login.
        </span>
      </div>

      <Card>
        <CardBody>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input label="Full Name *" error={errors.full_name?.message} {...register('full_name')} />
              <Input label="Email *" type="email" error={errors.email?.message} {...register('email')} />
              <Input label="Phone *" type="tel" placeholder="+91XXXXXXXXXX" error={errors.phone?.message} {...register('phone')} />
              <Input label="Subject Specialization" placeholder="e.g. Mathematics, Physics" {...register('subject_specialization')} />
              <Input label="Qualification" placeholder="e.g. M.Sc., B.Ed." {...register('qualification')} />
              <Input label="Joining Date" type="date" {...register('joining_date')} />
              <Input label="Base Salary (₹)" type="number" min={0} {...register('salary', { valueAsNumber: true })} />
            </div>
            <div className="flex gap-3 pt-2">
              <Button type="submit" loading={isSubmitting}>Create Teacher Account</Button>
              <Link href="/admin/teachers"><Button variant="secondary">Cancel</Button></Link>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}

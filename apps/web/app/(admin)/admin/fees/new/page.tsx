'use client';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import api from '@/lib/api';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Card, CardBody } from '@/components/ui/Card';

const schema = z.object({
  student_id: z.string().min(1, 'Student ID required'),
  fee_type: z.string().min(1, 'Fee type required'),
  amount: z.number().min(1, 'Amount required'),
  due_date: z.string().min(1, 'Due date required'),
  description: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

const feeTypeOptions = [
  { value: 'tuition', label: 'Tuition' },
  { value: 'exam', label: 'Exam' },
  { value: 'material', label: 'Material' },
  { value: 'other', label: 'Other' },
];

export default function NewFeePage() {
  const router = useRouter();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  async function onSubmit(data: FormData) {
    try {
      await api.post('/fees', data);
      toast.success('Fee created');
      router.push('/admin/fees');
    } catch (err: unknown) {
      const data = (err as { response?: { data?: { error?: string; message?: string } } })?.response?.data;
      const msg = data?.error ?? data?.message ?? 'Failed';
      toast.error(msg);
    }
  }

  return (
    <div className="p-6 max-w-xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/fees"><Button variant="ghost" size="sm"><ArrowLeft size={16} /> Back</Button></Link>
        <h1 className="text-2xl font-bold text-gray-900">Add Fee</h1>
      </div>
      <Card>
        <CardBody>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Student ID" error={errors.student_id?.message} {...register('student_id')} />
            <Select label="Fee Type" options={feeTypeOptions} error={errors.fee_type?.message} {...register('fee_type')} />
            <Input label="Amount (₹)" type="number" error={errors.amount?.message} {...register('amount', { valueAsNumber: true })} />
            <Input label="Due Date" type="date" error={errors.due_date?.message} {...register('due_date')} />
            <Input label="Description" {...register('description')} />
            <div className="flex gap-3">
              <Button type="submit" loading={isSubmitting}>Create Fee</Button>
              <Link href="/admin/fees"><Button variant="secondary">Cancel</Button></Link>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}

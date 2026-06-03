'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';

const schema = z.object({
  student_id: z.string().min(1, 'Student required'),
  fee_type: z.string().min(1, 'Fee type required'),
  amount: z.number().min(1, 'Amount required'),
  due_date: z.string().min(1, 'Due date required'),
  description: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

const feeTypeOptions = [
  { value: 'tuition', label: 'Tuition' }, { value: 'exam', label: 'Exam' },
  { value: 'transport', label: 'Transport' }, { value: 'library', label: 'Library' },
  { value: 'other', label: 'Other' },
];

interface Props {
  onSubmit: (data: FormData) => Promise<void>;
  loading?: boolean;
  studentId?: string;
}

export default function FeeForm({ onSubmit, loading, studentId }: Props) {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { student_id: studentId ?? '', due_date: new Date().toISOString().slice(0, 10) },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {!studentId && <Input label="Student ID" error={errors.student_id?.message} {...register('student_id')} />}
      <Select label="Fee Type *" options={feeTypeOptions} error={errors.fee_type?.message} {...register('fee_type')} />
      <Input label="Amount (₹) *" type="number" min={1} error={errors.amount?.message} {...register('amount', { valueAsNumber: true })} />
      <Input label="Due Date *" type="date" error={errors.due_date?.message} {...register('due_date')} />
      <Input label="Description" {...register('description')} />
      <Button type="submit" loading={loading}>Create Fee</Button>
    </form>
  );
}

'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Teacher } from '@/types';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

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

interface Props {
  defaultValues?: Partial<Teacher>;
  onSubmit: (data: FormData) => Promise<void>;
  loading?: boolean;
  isEdit?: boolean;
}

export default function TeacherForm({ defaultValues, onSubmit, loading, isEdit }: Props) {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: defaultValues ? {
      full_name: defaultValues.full_name,
      email: defaultValues.email,
      phone: defaultValues.phone ?? '',
      subject_specialization: defaultValues.subject ?? '',
      qualification: defaultValues.qualification ?? '',
      joining_date: defaultValues.joining_date?.slice(0, 10) ?? '',
      salary: defaultValues.salary,
    } : { joining_date: new Date().toISOString().slice(0, 10) },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Input label="Full Name *" error={errors.full_name?.message} {...register('full_name')} />
        <Input label="Email *" type="email" error={errors.email?.message} {...register('email')} disabled={isEdit} />
        <Input label="Phone *" type="tel" error={errors.phone?.message} {...register('phone')} />
        <Input label="Subject Specialization" placeholder="e.g. Mathematics" {...register('subject_specialization')} />
        <Input label="Qualification" placeholder="e.g. M.Sc., B.Ed." {...register('qualification')} />
        <Input label="Joining Date" type="date" {...register('joining_date')} />
        <Input label="Base Salary (₹)" type="number" min={0} {...register('salary', { valueAsNumber: true })} />
      </div>
      <Button type="submit" loading={loading}>{isEdit ? 'Save Changes' : 'Create Teacher Account'}</Button>
    </form>
  );
}

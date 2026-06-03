'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import api from '@/lib/api';

const schema = z.object({
  student_name: z.string().min(2, 'Name required'),
  email: z.string().email('Invalid email'),
  phone: z.string().min(10, 'Phone required'),
  class_applying: z.string().optional(),
  notes: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

interface Props { onSuccess?: () => void; }

export default function AdmissionForm({ onSuccess }: Props) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({ resolver: zodResolver(schema) });

  async function onSubmit(data: FormData) {
    try {
      await api.post('/admissions', data);
      toast.success('Application submitted! We will contact you soon.');
      reset(); onSuccess?.();
    } catch (e: unknown) {
      toast.error((e as { response?: { data?: { error?: string } } })?.response?.data?.error ?? 'Submission failed');
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Full Name *" error={errors.student_name?.message} {...register('student_name')} />
      <Input label="Email *" type="email" error={errors.email?.message} {...register('email')} />
      <Input label="Phone *" type="tel" error={errors.phone?.message} {...register('phone')} />
      <Input label="Class Applying For" placeholder="e.g. Grade 10 Science" {...register('class_applying')} />
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Message / Notes</label>
        <textarea
          rows={3}
          placeholder="Any additional information…"
          className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          {...register('notes')}
        />
      </div>
      <Button type="submit" loading={isSubmitting} className="w-full">Submit Application</Button>
    </form>
  );
}

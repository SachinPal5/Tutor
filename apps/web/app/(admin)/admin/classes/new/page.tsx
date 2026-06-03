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
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { Card, CardBody } from '@/components/ui/Card';

const schema = z.object({
  name: z.string().min(2, 'Name required'),
  grade: z.string().optional(),
  section: z.string().optional(),
  academic_year: z.string().regex(/^\d{4}-\d{4}$/, 'Format: 2024-2025').optional().or(z.literal('')),
  description: z.string().optional(),
  max_students: z.number().min(1).optional(),
  medium: z.enum(['English', 'Hindi', 'Gujarati', 'Other', '']).optional(),
});
type FormData = z.infer<typeof schema>;

export default function NewClassPage() {
  const router = useRouter();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  async function onSubmit(data: FormData) {
    try {
      await api.post('/classes', data);
      toast.success('Class created');
      router.push('/admin/classes');
    } catch (err: unknown) {
      const data = (err as { response?: { data?: { error?: string; message?: string } } })?.response?.data;
      const msg = data?.error ?? data?.message ?? 'Failed';
      toast.error(msg);
    }
  }

  return (
    <div className="p-6 max-w-xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/classes"><Button variant="ghost" size="sm"><ArrowLeft size={16} /> Back</Button></Link>
        <h1 className="text-2xl font-bold text-gray-900">Add Class</h1>
      </div>
      <Card>
        <CardBody>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Class Name" error={errors.name?.message} {...register('name')} />
            <div className="grid grid-cols-2 gap-4">
              <Input label="Grade" {...register('grade')} />
              <Input label="Section" {...register('section')} />
              <Input label="Academic Year" placeholder="2024-2025" error={errors.academic_year?.message} {...register('academic_year')} />
              <Input label="Max Students" type="number" {...register('max_students', { valueAsNumber: true })} />
            </div>
            <Select label="Medium" options={[
              { value: '', label: 'Select medium' },
              { value: 'English', label: 'English' },
              { value: 'Hindi', label: 'Hindi' },
              { value: 'Gujarati', label: 'Gujarati' },
              { value: 'Other', label: 'Other' },
            ]} {...register('medium')} />
            <Textarea label="Description" {...register('description')} />
            <div className="flex gap-3">
              <Button type="submit" loading={isSubmitting}>Create Class</Button>
              <Link href="/admin/classes"><Button variant="secondary">Cancel</Button></Link>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}

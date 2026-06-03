'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Course } from '@/types';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

const schema = z.object({
  title: z.string().min(2, 'Title required'),
  description: z.string().optional(),
  subject: z.string().optional(),
  price: z.number().min(0).optional(),
  is_published: z.boolean().optional(),
});
type FormData = z.infer<typeof schema>;

interface Props { defaultValues?: Partial<Course>; onSubmit: (data: FormData) => Promise<void>; loading?: boolean; isEdit?: boolean; }

export default function CourseForm({ defaultValues, onSubmit, loading, isEdit }: Props) {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: defaultValues ? {
      title: defaultValues.title, description: defaultValues.description ?? '',
      subject: defaultValues.subject ?? '', price: defaultValues.price,
      is_published: defaultValues.is_published,
    } : {},
  });
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Title *" error={errors.title?.message} {...register('title')} />
      <Input label="Description" {...register('description')} />
      <Input label="Subject" placeholder="e.g. Mathematics, Science" {...register('subject')} />
      <Input label="Price (₹)" type="number" min={0} {...register('price', { valueAsNumber: true })} />
      <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
        <input type="checkbox" className="rounded" {...register('is_published')} />
        Publish (visible to students)
      </label>
      <Button type="submit" loading={loading}>{isEdit ? 'Save Changes' : 'Create Course'}</Button>
    </form>
  );
}

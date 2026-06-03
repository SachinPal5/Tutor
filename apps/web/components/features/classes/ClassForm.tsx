'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Class } from '@/types';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';

const schema = z.object({
  name: z.string().min(2, 'Class name required'),
  grade: z.string().optional(),
  section: z.string().optional(),
  academic_year: z.string().optional(),
  description: z.string().optional(),
  max_students: z.number().min(1).optional(),
  medium: z.enum(['English', 'Hindi', 'Gujarati', 'Other']).optional(),
});
type FormData = z.infer<typeof schema>;

const mediumOptions = [
  { value: 'English', label: 'English' }, { value: 'Hindi', label: 'Hindi' },
  { value: 'Gujarati', label: 'Gujarati' }, { value: 'Other', label: 'Other' },
];

interface Props {
  defaultValues?: Partial<Class>;
  onSubmit: (data: FormData) => Promise<void>;
  loading?: boolean;
  isEdit?: boolean;
}

export default function ClassForm({ defaultValues, onSubmit, loading, isEdit }: Props) {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: defaultValues ? {
      name: defaultValues.name, grade: defaultValues.grade ?? '',
      section: defaultValues.section ?? '', academic_year: defaultValues.academic_year ?? '',
      description: defaultValues.description ?? '', max_students: defaultValues.max_students,
      medium: defaultValues.medium,
    } : {},
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Input label="Class Name *" error={errors.name?.message} {...register('name')} className="col-span-2" />
        <Input label="Grade" placeholder="e.g. 10" {...register('grade')} />
        <Input label="Section" placeholder="e.g. A" {...register('section')} />
        <Input label="Academic Year" placeholder="e.g. 2024-25" {...register('academic_year')} />
        <Input label="Max Students" type="number" min={1} {...register('max_students', { valueAsNumber: true })} />
        <Select label="Medium" options={mediumOptions} placeholder="Select medium" {...register('medium')} />
        <Input label="Description" {...register('description')} className="col-span-2" />
      </div>
      <Button type="submit" loading={loading}>{isEdit ? 'Save Changes' : 'Create Class'}</Button>
    </form>
  );
}

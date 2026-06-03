'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Student } from '@/types';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';

const schema = z.object({
  full_name: z.string().min(2, 'Name required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Min 8 chars').optional().or(z.literal('')),
  phone: z.string().optional(),
  date_of_birth: z.string().optional(),
  school_name: z.string().optional(),
  board: z.enum(['CBSE', 'ICSE', 'SSC', 'GSEB', 'OTHER']).optional(),
  medium: z.string().optional(),
  parent_name: z.string().optional(),
  parent_phone: z.string().optional(),
  address: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

const boardOptions = [
  { value: 'CBSE', label: 'CBSE' }, { value: 'ICSE', label: 'ICSE' },
  { value: 'SSC', label: 'SSC' }, { value: 'GSEB', label: 'GSEB' }, { value: 'OTHER', label: 'Other' },
];

interface Props {
  defaultValues?: Partial<Student>;
  onSubmit: (data: FormData) => Promise<void>;
  loading?: boolean;
  isEdit?: boolean;
}

export default function StudentForm({ defaultValues, onSubmit, loading, isEdit }: Props) {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: defaultValues ? {
      full_name: defaultValues.full_name,
      email: defaultValues.email,
      phone: defaultValues.phone ?? '',
      date_of_birth: defaultValues.date_of_birth ?? '',
      school_name: defaultValues.school_name ?? '',
      board: defaultValues.board,
      medium: defaultValues.medium ?? '',
      parent_name: defaultValues.parent_name ?? '',
      parent_phone: defaultValues.parent_phone ?? '',
      address: defaultValues.address ?? '',
    } : {},
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Input label="Full Name *" error={errors.full_name?.message} {...register('full_name')} />
        <Input label="Email *" type="email" error={errors.email?.message} {...register('email')} disabled={isEdit} />
        {!isEdit && (
          <Input label="Password" type="password" placeholder="Blank = ChangeMe@123" error={errors.password?.message} {...register('password')} />
        )}
        <Input label="Phone" {...register('phone')} />
        <Input label="Date of Birth" type="date" {...register('date_of_birth')} />
        <Input label="School Name" {...register('school_name')} />
        <Select label="Board" options={boardOptions} placeholder="Select board" {...register('board')} />
        <Input label="Medium" placeholder="English / Hindi / Gujarati" {...register('medium')} />
        <Input label="Parent Name" {...register('parent_name')} />
        <Input label="Parent Phone" {...register('parent_phone')} />
        <Input label="Address" {...register('address')} className="col-span-2" />
      </div>
      <Button type="submit" loading={loading}>{isEdit ? 'Save Changes' : 'Create Student'}</Button>
    </form>
  );
}

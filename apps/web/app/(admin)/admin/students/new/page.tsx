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
  full_name: z.string().min(2, 'Name required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Min 8 characters').optional().or(z.literal('')),
  phone: z.string().optional(),
  parent_name: z.string().optional(),
  parent_phone: z.string().optional(),
  address: z.string().optional(),
  school_name: z.string().optional(),
  board: z.enum(['CBSE', 'ICSE', 'SSC', 'GSEB', 'OTHER']).optional(),
  medium: z.string().optional(),
  date_of_birth: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

const boardOptions = [
  { value: 'CBSE', label: 'CBSE' },
  { value: 'ICSE', label: 'ICSE' },
  { value: 'SSC', label: 'SSC' },
  { value: 'GSEB', label: 'GSEB' },
  { value: 'OTHER', label: 'Other' },
];

export default function NewStudentPage() {
  const router = useRouter();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  async function onSubmit(data: FormData) {
    try {
      await api.post('/students', data);
      toast.success('Student created');
      router.push('/admin/students');
    } catch (err: unknown) {
      const data = (err as { response?: { data?: { error?: string; message?: string } } })?.response?.data;
      const msg = data?.error ?? data?.message ?? 'Failed to create student';
      toast.error(msg);
    }
  }

  return (
    <div className="p-6 max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/students"><Button variant="ghost" size="sm"><ArrowLeft size={16} /> Back</Button></Link>
        <h1 className="text-2xl font-bold text-gray-900">Add Student</h1>
      </div>
      <Card>
        <CardBody>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input label="Full Name *" error={errors.full_name?.message} {...register('full_name')} />
              <Input label="Email *" type="email" error={errors.email?.message} {...register('email')} />
              <Input label="Password" type="password" placeholder="Leave blank to use default" error={errors.password?.message} {...register('password')} />
              <Input label="Phone" {...register('phone')} />
              <Input label="Date of Birth" type="date" {...register('date_of_birth')} />
              <Input label="School Name" {...register('school_name')} />
              <Select label="Board" options={boardOptions} placeholder="Select board" {...register('board')} />
              <Input label="Medium" placeholder="e.g. English, Hindi" {...register('medium')} />
              <Input label="Parent Name" {...register('parent_name')} />
              <Input label="Parent Phone" {...register('parent_phone')} />
              <Input label="Address" {...register('address')} className="col-span-2" />
            </div>
            <div className="flex gap-3 pt-2">
              <Button type="submit" loading={isSubmitting}>Create Student</Button>
              <Link href="/admin/students"><Button variant="secondary">Cancel</Button></Link>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}

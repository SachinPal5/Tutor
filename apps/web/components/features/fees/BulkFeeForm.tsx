'use client';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import SearchableDropdown from '@/components/features/shared/SearchableDropdown';
import api from '@/lib/api';
import type { Class } from '@/types';

const schema = z.object({
  class_id: z.string().min(1, 'Class required'),
  fee_type: z.string().min(1, 'Fee type required'),
  amount: z.number().min(1, 'Amount required'),
  due_date: z.string().min(1, 'Due date required'),
  description: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

const feeTypeOptions = [
  { value: 'tuition', label: 'Tuition' }, { value: 'exam', label: 'Exam' },
  { value: 'transport', label: 'Transport' }, { value: 'library', label: 'Library' }, { value: 'other', label: 'Other' },
];

interface Props { onSuccess?: () => void; }

export default function BulkFeeForm({ onSuccess }: Props) {
  const [classes, setClasses] = useState<Class[]>([]);
  const [classId, setClassId] = useState('');
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { due_date: new Date().toISOString().slice(0, 10) },
  });

  useEffect(() => {
    api.get('/classes?limit=200').then((r) => setClasses(r.data.data ?? [])).catch(() => {});
  }, []);

  async function onSubmit(data: FormData) {
    try {
      await api.post('/fees/bulk', data);
      toast.success('Bulk fees created');
      onSuccess?.();
    } catch (e: unknown) {
      toast.error((e as { response?: { data?: { error?: string } } })?.response?.data?.error ?? 'Bulk fee creation failed');
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <SearchableDropdown
        label="Class *"
        options={classes.map((c) => ({ value: c.id, label: c.name }))}
        value={classId}
        onChange={(v) => { setClassId(v); setValue('class_id', v); }}
        placeholder="Select class…"
      />
      <Select label="Fee Type *" options={feeTypeOptions} error={errors.fee_type?.message} {...register('fee_type')} />
      <Input label="Amount per Student (₹) *" type="number" min={1} error={errors.amount?.message} {...register('amount', { valueAsNumber: true })} />
      <Input label="Due Date *" type="date" error={errors.due_date?.message} {...register('due_date')} />
      <Input label="Description" {...register('description')} />
      <Button type="submit" loading={isSubmitting}>Create Bulk Fees</Button>
    </form>
  );
}

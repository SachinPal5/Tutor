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
  student_id: z.string().min(1, 'Student ID required'),
  amount: z.number().min(1, 'Amount required'),
  payment_method: z.enum(['cash', 'upi', 'bank_transfer', 'cheque', 'other']),
  reference_number: z.string().optional(),
  notes: z.string().optional(),
  fee_ids: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

const methodOptions = [
  { value: 'cash', label: 'Cash' },
  { value: 'upi', label: 'UPI' },
  { value: 'bank_transfer', label: 'Bank Transfer' },
  { value: 'cheque', label: 'Cheque' },
  { value: 'other', label: 'Other' },
];

export default function NewPaymentPage() {
  const router = useRouter();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { payment_method: 'cash' },
  });

  async function onSubmit(data: FormData) {
    try {
      const payload = {
        ...data,
        fee_ids: data.fee_ids ? data.fee_ids.split(',').map((s) => s.trim()).filter(Boolean) : [],
      };
      await api.post('/payments', payload);
      toast.success('Payment recorded');
      router.push('/admin/payments');
    } catch (err: unknown) {
      const data = (err as { response?: { data?: { error?: string; message?: string } } })?.response?.data;
      const msg = data?.error ?? data?.message ?? 'Failed';
      toast.error(msg);
    }
  }

  return (
    <div className="p-6 max-w-xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/payments"><Button variant="ghost" size="sm"><ArrowLeft size={16} /> Back</Button></Link>
        <h1 className="text-2xl font-bold text-gray-900">Record Payment</h1>
      </div>
      <Card>
        <CardBody>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Student ID" error={errors.student_id?.message} {...register('student_id')} />
            <Input label="Amount (₹)" type="number" error={errors.amount?.message} {...register('amount', { valueAsNumber: true })} />
            <Select label="Payment Method" options={methodOptions} {...register('payment_method')} />
            <Input label="Reference Number" {...register('reference_number')} />
            <Input label="Fee IDs (comma-separated)" placeholder="uuid1, uuid2" {...register('fee_ids')} />
            <Textarea label="Notes" {...register('notes')} />
            <div className="flex gap-3">
              <Button type="submit" loading={isSubmitting}>Record Payment</Button>
              <Link href="/admin/payments"><Button variant="secondary">Cancel</Button></Link>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}

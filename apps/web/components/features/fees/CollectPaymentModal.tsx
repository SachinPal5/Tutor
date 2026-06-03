'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Fee } from '@/types';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import api from '@/lib/api';

const schema = z.object({
  amount: z.number().min(1, 'Amount required'),
  payment_method: z.enum(['cash', 'upi', 'bank_transfer', 'cheque', 'other']),
  reference_number: z.string().optional(),
  notes: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

const methodOptions = [
  { value: 'cash', label: 'Cash' }, { value: 'upi', label: 'UPI' },
  { value: 'bank_transfer', label: 'Bank Transfer' }, { value: 'cheque', label: 'Cheque' }, { value: 'other', label: 'Other' },
];

interface Props { open: boolean; onClose: () => void; fee: Fee | null; onSuccess?: () => void; }

export default function CollectPaymentModal({ open, onClose, fee, onSuccess }: Props) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { payment_method: 'cash', amount: fee?.amount },
  });

  async function onSubmit(data: FormData) {
    if (!fee) return;
    try {
      await api.post('/payments', { ...data, student_id: fee.student_id, fee_id: fee.id });
      toast.success('Payment recorded');
      reset(); onSuccess?.(); onClose();
    } catch (e: unknown) {
      toast.error((e as { response?: { data?: { error?: string } } })?.response?.data?.error ?? 'Payment failed');
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Collect Payment" size="sm">
      {fee && (
        <div className="mb-4 bg-gray-50 rounded-lg p-3 text-sm">
          <p className="font-medium text-gray-800">{fee.student_name}</p>
          <p className="text-gray-500 capitalize">{fee.fee_type} · Due {fee.due_date}</p>
          <p className="text-indigo-700 font-semibold mt-1">Outstanding: ₹{fee.amount.toLocaleString()}</p>
        </div>
      )}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Amount (₹) *" type="number" error={errors.amount?.message} {...register('amount', { valueAsNumber: true })} />
        <Select label="Payment Method *" options={methodOptions} {...register('payment_method')} />
        <Input label="Reference / Transaction ID" {...register('reference_number')} />
        <Input label="Notes" {...register('notes')} />
        <div className="flex gap-3">
          <Button type="submit" loading={isSubmitting}>Record Payment</Button>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
        </div>
      </form>
    </Modal>
  );
}

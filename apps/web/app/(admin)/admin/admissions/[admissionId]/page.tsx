'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import api from '@/lib/api';
import type { Admission } from '@/types';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { PageSpinner } from '@/components/ui/Spinner';

const schema = z.object({
  status: z.enum(['approved', 'rejected', 'waitlisted']),
  admin_notes: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

const statusOptions = [
  { value: 'approved', label: 'Approve' },
  { value: 'rejected', label: 'Reject' },
  { value: 'waitlisted', label: 'Waitlist' },
];

const badgeMap: Record<string, 'yellow' | 'green' | 'red' | 'blue' | 'gray'> = {
  pending: 'yellow', approved: 'green', rejected: 'red', waitlisted: 'blue',
};

export default function AdmissionDetailPage() {
  const { admissionId } = useParams<{ admissionId: string }>();
  const [admission, setAdmission] = useState<Admission | null>(null);
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { status: 'approved' },
  });

  useEffect(() => {
    api.get(`/admissions/${admissionId}`).then((r) => setAdmission(r.data))
      .catch(() => toast.error('Not found'));
  }, [admissionId]);

  async function onSubmit(data: FormData) {
    try {
      await api.patch(`/admissions/${admissionId}/review`, data);
      toast.success('Admission reviewed');
      const r = await api.get(`/admissions/${admissionId}`);
      setAdmission(r.data);
    } catch { toast.error('Review failed'); }
  }

  if (!admission) return <PageSpinner />;

  return (
    <div className="p-6 max-w-xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/admissions"><Button variant="ghost" size="sm"><ArrowLeft size={16} /> Back</Button></Link>
        <h1 className="text-2xl font-bold text-gray-900">Admission Review</h1>
      </div>
      <Card className="mb-4">
        <CardHeader><h2 className="font-semibold">Applicant Details</h2></CardHeader>
        <CardBody className="space-y-2 text-sm text-gray-700">
          <p><span className="font-medium">Name:</span> {admission.student_name}</p>
          <p><span className="font-medium">Email:</span> {admission.email}</p>
          <p><span className="font-medium">Phone:</span> {admission.phone ?? '—'}</p>
          <p><span className="font-medium">Class:</span> {admission.class_applying ?? '—'}</p>
          <p><span className="font-medium">Notes:</span> {admission.notes ?? '—'}</p>
          <p><span className="font-medium">Status:</span> <Badge variant={badgeMap[admission.status] ?? 'gray'}>{admission.status}</Badge></p>
        </CardBody>
      </Card>
      {admission.status === 'pending' && (
        <Card>
          <CardHeader><h2 className="font-semibold">Review</h2></CardHeader>
          <CardBody>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Select label="Decision" options={statusOptions} {...register('status')} />
              <Textarea label="Admin Notes" {...register('admin_notes')} />
              <Button type="submit" loading={isSubmitting}>Submit Review</Button>
            </form>
          </CardBody>
        </Card>
      )}
    </div>
  );
}

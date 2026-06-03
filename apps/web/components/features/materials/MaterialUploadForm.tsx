'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { FileUpload } from '@/components/ui/FileUpload';
import api from '@/lib/api';

const schema = z.object({
  title: z.string().min(2, 'Title required'),
  description: z.string().optional(),
  is_public: z.boolean(),
});
type FormData = z.infer<typeof schema>;

interface Props { classId?: string; courseId?: string; onSuccess?: () => void; }

export default function MaterialUploadForm({ classId, courseId, onSuccess }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { is_public: false },
  });

  async function onSubmit(data: FormData) {
    if (!file) { toast.error('Please select a file'); return; }
    const form = new FormData();
    form.append('file', file);
    form.append('title', data.title);
    if (data.description) form.append('description', data.description);
    form.append('is_public', String(data.is_public));
    if (classId) form.append('class_id', classId);
    if (courseId) form.append('course_id', courseId);
    try {
      await api.post('/materials', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Material uploaded');
      reset(); setFile(null); onSuccess?.();
    } catch (e: unknown) {
      toast.error((e as { response?: { data?: { error?: string } } })?.response?.data?.error ?? 'Upload failed');
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Title *" error={errors.title?.message} {...register('title')} />
      <Input label="Description" {...register('description')} />
      <FileUpload label="File (PDF, DOC, etc.)" accept=".pdf,.doc,.docx,.ppt,.pptx,.xlsx" onChange={(f) => setFile(f)} />
      <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
        <input type="checkbox" className="rounded" {...register('is_public')} />
        Make this material public
      </label>
      <Button type="submit" loading={isSubmitting}>Upload Material</Button>
    </form>
  );
}

'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

const schema = z.object({
  title: z.string().min(2, 'Title required'),
  description: z.string().optional(),
  video_url: z.string().url('Valid URL required').optional().or(z.literal('')),
  duration_minutes: z.number().min(1).optional(),
  is_free: z.boolean(),
});
type FormData = z.infer<typeof schema>;

interface Props { onSubmit: (data: FormData) => Promise<void>; loading?: boolean; }

export default function LectureForm({ onSubmit, loading }: Props) {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { is_free: false },
  });
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Title *" error={errors.title?.message} {...register('title')} />
      <Input label="Description" {...register('description')} />
      <Input label="Video URL" type="url" placeholder="https://…" error={errors.video_url?.message} {...register('video_url')} />
      <Input label="Duration (minutes)" type="number" min={1} {...register('duration_minutes', { valueAsNumber: true })} />
      <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
        <input type="checkbox" className="rounded" {...register('is_free')} />
        Free lecture (visible without login)
      </label>
      <Button type="submit" loading={loading}>Save Lecture</Button>
    </form>
  );
}

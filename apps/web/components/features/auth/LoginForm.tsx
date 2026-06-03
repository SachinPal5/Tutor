'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});
type FormData = z.infer<typeof schema>;

interface Props {
  onSubmit: (email: string, password: string) => Promise<void>;
  loading?: boolean;
  submitLabel?: string;
}

export default function LoginForm({ onSubmit, loading, submitLabel = 'Sign In' }: Props) {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  async function submit(data: FormData) {
    await onSubmit(data.email, data.password);
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4">
      <Input label="Email" type="email" placeholder="you@example.com" error={errors.email?.message} {...register('email')} />
      <Input label="Password" type="password" placeholder="••••••••" error={errors.password?.message} {...register('password')} />
      <Button type="submit" loading={loading} className="w-full">{submitLabel}</Button>
    </form>
  );
}

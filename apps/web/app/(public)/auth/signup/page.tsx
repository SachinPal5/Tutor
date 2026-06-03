'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { CheckCircle, Sparkles } from 'lucide-react';
import api, { setAuthCookie } from '@/lib/api';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

const boardOptions = [
  { value: 'CBSE', label: 'CBSE' },
  { value: 'ICSE', label: 'ICSE' },
  { value: 'SSC', label: 'SSC' },
  { value: 'GSEB', label: 'GSEB' },
  { value: 'OTHER', label: 'Other' },
];

const phoneRegex = /^\+?[0-9]{10,15}$/;

const schema = z.object({
  full_name: z.string().trim().min(2, 'Full name is required'),
  email: z.string().trim().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirm_password: z.string().min(8, 'Confirm password is required'),
  phone: z.string()
    .trim()
    .optional()
    .transform((val) => (val === '' ? undefined : val))
    .refine((val) => !val || phoneRegex.test(val), {
      message: 'Phone must be 10-15 digits, with optional + country code',
    }),
  school_name: z.string().trim().max(200, 'School name is too long').optional().transform((val) => (val === '' ? undefined : val)),
  board: z.enum(['CBSE', 'ICSE', 'SSC', 'GSEB', 'OTHER']).optional(),
  medium: z.string().trim().max(50, 'Medium is too long').optional().transform((val) => (val === '' ? undefined : val)),
});

type FormData = z.infer<typeof schema>;

const formSchema = schema.refine((data) => data.password === data.confirm_password, {
  message: 'Passwords do not match',
  path: ['confirm_password'],
});

export default function SignupPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  async function onSubmit(data: FormData) {
    setLoading(true);
    try {
      const payload = {
        full_name: data.full_name,
        email: data.email,
        password: data.password,
        phone: data.phone,
        school_name: data.school_name,
        board: data.board,
        medium: data.medium,
      };

      const res = await api.post('/auth/register', payload);
      setAuthCookie(res.data.token);
      toast.success('Registration successful! Redirecting to dashboard...');
      router.replace('/student/dashboard');
    } catch (err: unknown) {
      const d = (err as { response?: { data?: { error?: string; message?: string } } })?.response?.data;
      toast.error(d?.error ?? d?.message ?? 'Registration failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-12 text-slate-50">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1.05fr_0.95fr] items-center">
        <Card className="overflow-hidden bg-slate-900/90 shadow-2xl ring-1 ring-white/10">
          <div className="p-10">
            <p className="text-sm uppercase tracking-[0.24em] text-cyan-300">Join KGT Smart Learner</p>
            <h1 className="mt-5 text-4xl font-semibold text-white">Register as a student</h1>
            <p className="mt-4 max-w-xl text-slate-300 leading-7">
              Sign up once to unlock your tuition dashboard, download notes, view class schedules, and get board exam support from your teachers.
            </p>

            <div className="mt-10 space-y-4">
              {[
                'Secure account with student-only access',
                'Receive class notifications and attendance reports',
                'Download notes, homework and exam preparation material',
              ].map((item) => (
                <div key={item} className="flex gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-300">
                    <CheckCircle size={20} />
                  </span>
                  <p className="text-sm text-slate-300 leading-6">{item}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 rounded-3xl bg-slate-950/80 p-5 ring-1 ring-white/10">
              <p className="text-sm text-slate-400">
                Already registered?{' '}
                <Link href="/auth/login" className="text-cyan-200 font-medium hover:underline">
                  Sign in here
                </Link>
              </p>
            </div>
          </div>
        </Card>

        <Card className="overflow-hidden shadow-2xl ring-1 ring-white/10">
          <div className="p-8 sm:p-10 bg-slate-950">
            <div className="mb-8">
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-400">Student Signup</p>
              <h2 className="mt-4 text-3xl font-semibold text-white">Create your access</h2>
              <p className="mt-2 text-sm text-slate-400">Fill in your details to join the tuition portal and start learning.</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="Full Name" error={errors.full_name?.message} className="bg-slate-900 border-slate-700 text-white" {...register('full_name')} />
                <Input label="Email" type="email" error={errors.email?.message} className="bg-slate-900 border-slate-700 text-white" {...register('email')} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="Password" type="password" error={errors.password?.message} className="bg-slate-900 border-slate-700 text-white" {...register('password')} />
                <Input label="Confirm Password" type="password" error={errors.confirm_password?.message} className="bg-slate-900 border-slate-700 text-white" {...register('confirm_password')} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="Phone" error={errors.phone?.message} className="bg-slate-900 border-slate-700 text-white" {...register('phone')} />
                <Input label="School Name" error={errors.school_name?.message} className="bg-slate-900 border-slate-700 text-white" {...register('school_name')} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select label="Board" options={boardOptions} placeholder="Select board" className="bg-slate-900 border-slate-700 text-white" {...register('board')} />
                <Input label="Medium" error={errors.medium?.message} className="bg-slate-900 border-slate-700 text-white" {...register('medium')} />
              </div>

              <Button type="submit" loading={loading} className="w-full bg-cyan-500 text-slate-950 hover:bg-cyan-400">
                Create Account
              </Button>
            </form>
          </div>
        </Card>
      </div>
    </div>
  );
}

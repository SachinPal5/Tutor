'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { GraduationCap, ShieldCheck, Sparkles } from 'lucide-react';
import api, { setAuthCookie, clearAuthCookie, getTokenPayload } from '@/lib/api';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});
type FormData = z.infer<typeof schema>;

export default function StudentLoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  async function onSubmit(data: FormData) {
    setLoading(true);
    try {
      const res = await api.post('/auth/login', data);
      setAuthCookie(res.data.token);
      const payload = getTokenPayload();
      const role = payload?.role;

      if (role === 'admin' || role === 'teacher') {
        clearAuthCookie();
        toast.error('This is the student portal. Staff must login at the Staff Portal.');
        return;
      }

      router.replace('/student/dashboard');
    } catch (err: unknown) {
      const d = (err as { response?: { data?: { error?: string; message?: string } } })?.response?.data;
      toast.error(d?.error ?? d?.message ?? 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 px-4 py-12">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-[2rem] bg-gradient-to-br from-indigo-600 via-sky-600 to-cyan-500 p-10 shadow-2xl ring-1 ring-white/10">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-3xl bg-white/10 mb-6">
            <GraduationCap size={28} className="text-white" />
          </div>
          <h1 className="text-4xl font-semibold tracking-tight text-white">Student Login</h1>
          <p className="mt-4 max-w-xl text-base text-slate-200 leading-7">
            Access your tuition dashboard, get your notes, attendance updates, homework, and exam preparation tools in one secure student portal.
          </p>

          <div className="mt-10 space-y-4">
            {[
              'Fast access to class notes and study materials',
              'Track attendance and schedule updates',
              'Secure student-only portal for board exam prep',
            ].map((item) => (
              <div key={item} className="flex items-start gap-3">
                <span className="mt-1 rounded-full bg-white/15 p-2 text-cyan-100">
                  <Sparkles size={18} />
                </span>
                <p className="text-sm leading-6 text-slate-100">{item}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 rounded-3xl bg-slate-900/50 p-5 ring-1 ring-white/10">
            <div className="flex items-center gap-3 text-sm text-slate-200">
              <ShieldCheck size={18} />
              <span>Only registered students can access notes and progress reports.</span>
            </div>
          </div>
        </div>

        <Card className="overflow-hidden shadow-2xl">
          <div className="p-8 sm:p-10 bg-slate-950">
            <div className="mb-8">
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-400">Student Portal</p>
              <h2 className="mt-4 text-3xl font-semibold text-white">Welcome back</h2>
              <p className="mt-2 text-sm text-slate-400">Sign in to continue to your tuition dashboard and study library.</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <Input
                label="Email"
                type="email"
                placeholder="student@example.com"
                error={errors.email?.message}
                className="bg-slate-900 border-slate-700 text-white placeholder-slate-500"
                {...register('email')}
              />
              <Input
                label="Password"
                type="password"
                placeholder="Enter your password"
                error={errors.password?.message}
                className="bg-slate-900 border-slate-700 text-white"
                {...register('password')}
              />
              <Button type="submit" loading={loading} className="w-full bg-indigo-600 hover:bg-indigo-700">
                Sign In
              </Button>
            </form>

            <div className="mt-6 text-sm text-slate-400 space-y-3">
              <p className="text-center">
                Don&apos;t have an account?{' '}
                <Link href="/auth/signup" className="text-white font-medium hover:underline">
                  Register now
                </Link>
              </p>
              <p className="text-center">
                Staff access is available at{' '}
                <Link href="/staff/login" className="text-cyan-300 font-medium hover:underline">
                  Staff Portal →
                </Link>
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

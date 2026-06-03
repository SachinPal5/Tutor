'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Shield, Briefcase, Sparkles } from 'lucide-react';
import api, { setAuthCookie, clearAuthCookie, getTokenPayload } from '@/lib/api';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});
type FormData = z.infer<typeof schema>;

export default function StaffLoginPage() {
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

      if (role === 'student') {
        clearAuthCookie();
        toast.error('Students please use the Student Portal to login.');
        return;
      }

      if (role === 'admin') router.replace('/admin/dashboard');
      else if (role === 'teacher') router.replace('/teacher/dashboard');
      else {
        clearAuthCookie();
        toast.error('Unrecognised account. Contact admin.');
      }
    } catch (err: unknown) {
      const d = (err as { response?: { data?: { error?: string; message?: string } } })?.response?.data;
      toast.error(d?.error ?? d?.message ?? 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-12 text-slate-100">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1.05fr_0.95fr] items-center">
        <Card className="overflow-hidden bg-slate-900/95 shadow-2xl ring-1 ring-white/10">
          <div className="p-10">
            <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-indigo-600/10 text-indigo-300 mb-6">
              <Briefcase size={26} />
            </div>
            <h1 className="text-4xl font-semibold text-white">Staff Portal Login</h1>
            <p className="mt-4 max-w-xl text-slate-300 leading-7">
              Secure admin and teacher access for managing classes, student records, fees, and tuition content.
            </p>

            <div className="mt-10 space-y-4">
              {[
                'Admin dashboard for institute management',
                'Teacher access for uploading notes and lectures',
                'Secure role-based access with staff-only routing',
              ].map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <span className="mt-1 rounded-2xl bg-indigo-500/10 p-2 text-indigo-300">
                    <Sparkles size={18} />
                  </span>
                  <p className="text-sm text-slate-300 leading-6">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card className="overflow-hidden shadow-2xl ring-1 ring-white/10">
          <div className="p-8 sm:p-10 bg-slate-950">
            <div className="mb-8">
              <p className="text-sm uppercase tracking-[0.3em] text-indigo-400">Staff Login</p>
              <h2 className="mt-4 text-3xl font-semibold text-white">Secure access</h2>
              <p className="mt-2 text-sm text-slate-400">Login with your staff credentials to manage tuition operations.</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <Input
                label="Email"
                type="email"
                placeholder="staff@kgtsmartlearner.com"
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

            <div className="mt-6 text-sm text-slate-400">
              <p className="text-center">
                Student login is available at{' '}
                <Link href="/auth/login" className="text-indigo-200 font-medium hover:underline">
                  Student Portal →
                </Link>
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

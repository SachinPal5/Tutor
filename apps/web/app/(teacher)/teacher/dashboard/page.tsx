'use client';
import { useEffect, useState } from 'react';
import { BookOpen, Users, DollarSign } from 'lucide-react';
import api from '@/lib/api';
import { Card, CardBody } from '@/components/ui/Card';
import { PageSpinner } from '@/components/ui/Spinner';

export default function TeacherDashboard() {
  const [stats, setStats] = useState<{ classes: number; students: number; pendingFees: number } | null>(null);

  useEffect(() => {
    async function load() {
      const [c, f] = await Promise.allSettled([
        api.get('/classes?limit=100'),
        api.get('/fees/teacher?status=pending&limit=1'),
      ]);
      setStats({
        classes: c.status === 'fulfilled' ? (c.value.data.total ?? (c.value.data.data ?? []).length) : 0,
        students: 0,
        pendingFees: f.status === 'fulfilled' ? (f.value.data.total ?? 0) : 0,
      });
    }
    load();
  }, []);

  if (!stats) return <PageSpinner />;

  const cards = [
    { label: 'My Classes', value: stats.classes, icon: BookOpen, color: 'text-indigo-600 bg-indigo-50' },
    { label: 'Pending Fees', value: stats.pendingFees, icon: DollarSign, color: 'text-red-600 bg-red-50' },
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Teacher Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardBody className="flex items-center gap-4">
              <div className={`p-3 rounded-lg ${color}`}><Icon size={22} /></div>
              <div>
                <p className="text-sm text-gray-500">{label}</p>
                <p className="text-2xl font-bold text-gray-900">{value}</p>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>
    </div>
  );
}

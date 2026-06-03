'use client';
import { useEffect, useState } from 'react';
import { Users, GraduationCap, BookOpen, DollarSign } from 'lucide-react';
import api from '@/lib/api';
import { Card, CardBody } from '@/components/ui/Card';
import { PageSpinner } from '@/components/ui/Spinner';

interface Stats {
  students: number;
  teachers: number;
  classes: number;
  pendingFees: number;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    async function load() {
      const [s, t, c, f] = await Promise.allSettled([
        api.get('/students?limit=1'),
        api.get('/teachers?limit=1'),
        api.get('/classes?limit=1'),
        api.get('/fees?status=pending&limit=1'),
      ]);
      setStats({
        students: s.status === 'fulfilled' ? (s.value.data.total ?? 0) : 0,
        teachers: t.status === 'fulfilled' ? (t.value.data.total ?? 0) : 0,
        classes: c.status === 'fulfilled' ? (c.value.data.total ?? 0) : 0,
        pendingFees: f.status === 'fulfilled' ? (f.value.data.total ?? 0) : 0,
      });
    }
    load();
  }, []);

  if (!stats) return <PageSpinner />;

  const cards = [
    { label: 'Students', value: stats.students, icon: GraduationCap, color: 'text-blue-600 bg-blue-50' },
    { label: 'Teachers', value: stats.teachers, icon: Users, color: 'text-green-600 bg-green-50' },
    { label: 'Classes', value: stats.classes, icon: BookOpen, color: 'text-indigo-600 bg-indigo-50' },
    { label: 'Pending Fees', value: stats.pendingFees, icon: DollarSign, color: 'text-red-600 bg-red-50' },
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardBody className="flex items-center gap-4">
              <div className={`p-3 rounded-lg ${color}`}>
                <Icon size={22} />
              </div>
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

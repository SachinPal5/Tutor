'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { PageSpinner } from '@/components/ui/Spinner';

interface Summary {
  totalStudents: number;
  totalTeachers: number;
  totalClasses: number;
  totalRevenue: number;
  pendingFees: number;
  totalAdmissions: number;
}

export default function AnalyticsPage() {
  const [summary, setSummary] = useState<Summary | null>(null);

  useEffect(() => {
    async function load() {
      const [s, t, c, f, p, a] = await Promise.allSettled([
        api.get('/students?limit=1'),
        api.get('/teachers?limit=1'),
        api.get('/classes?limit=1'),
        api.get('/fees?status=pending&limit=1'),
        api.get('/payments?limit=1'),
        api.get('/admissions?limit=1'),
      ]);
      setSummary({
        totalStudents: s.status === 'fulfilled' ? (s.value.data.total ?? 0) : 0,
        totalTeachers: t.status === 'fulfilled' ? (t.value.data.total ?? 0) : 0,
        totalClasses: c.status === 'fulfilled' ? (c.value.data.total ?? 0) : 0,
        pendingFees: f.status === 'fulfilled' ? (f.value.data.total ?? 0) : 0,
        totalRevenue: 0,
        totalAdmissions: a.status === 'fulfilled' ? (a.value.data.total ?? 0) : 0,
      });
    }
    load();
  }, []);

  if (!summary) return <PageSpinner />;

  const metrics = [
    { label: 'Total Students', value: summary.totalStudents },
    { label: 'Total Teachers', value: summary.totalTeachers },
    { label: 'Active Classes', value: summary.totalClasses },
    { label: 'Pending Fees', value: summary.pendingFees },
    { label: 'Total Admissions', value: summary.totalAdmissions },
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Analytics</h1>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {metrics.map(({ label, value }) => (
          <Card key={label}>
            <CardBody>
              <p className="text-sm text-gray-500">{label}</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
            </CardBody>
          </Card>
        ))}
      </div>
    </div>
  );
}

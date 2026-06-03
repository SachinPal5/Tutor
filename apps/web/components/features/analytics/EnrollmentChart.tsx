'use client';
import { useEffect, useState } from 'react';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import api from '@/lib/api';

interface ClassData { name: string; student_count: number; }

export default function EnrollmentChart() {
  const [data, setData] = useState<ClassData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/classes?limit=10')
      .then((r) => setData((r.data.data ?? []).map((c: ClassData) => ({ name: c.name, student_count: c.student_count ?? 0 }))))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const max = Math.max(...data.map((d) => d.student_count), 1);

  return (
    <Card>
      <CardHeader><h3 className="font-semibold text-gray-800">Enrollment by Class</h3></CardHeader>
      <CardBody>
        {loading ? (
          <div className="h-40 flex items-center justify-center text-gray-400 text-sm">Loading…</div>
        ) : data.length === 0 ? (
          <div className="h-40 flex items-center justify-center text-gray-400 text-sm">No data</div>
        ) : (
          <div className="space-y-2">
            {data.map((d) => (
              <div key={d.name}>
                <div className="flex justify-between text-xs text-gray-600 mb-0.5">
                  <span className="truncate max-w-[120px]">{d.name}</span>
                  <span className="font-medium">{d.student_count}</span>
                </div>
                <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${(d.student_count / max) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </CardBody>
    </Card>
  );
}

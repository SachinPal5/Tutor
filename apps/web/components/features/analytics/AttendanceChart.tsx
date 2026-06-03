'use client';
import { useEffect, useState } from 'react';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import api from '@/lib/api';

interface DayData { date: string; present: number; absent: number; total: number; }

interface Props { classId?: string; days?: number; }

export default function AttendanceChart({ classId, days = 30 }: Props) {
  const [data, setData] = useState<DayData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams({ days: String(days) });
    if (classId) params.set('class_id', classId);
    api.get(`/attendance/summary?${params}`)
      .then((r) => setData(r.data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [classId, days]);

  const max = Math.max(...data.map((d) => d.total), 1);

  return (
    <Card>
      <CardHeader><h3 className="font-semibold text-gray-800">Attendance Trend (last {days} days)</h3></CardHeader>
      <CardBody>
        {loading ? (
          <div className="h-40 flex items-center justify-center text-gray-400 text-sm">Loading…</div>
        ) : data.length === 0 ? (
          <div className="h-40 flex items-center justify-center text-gray-400 text-sm">No data</div>
        ) : (
          <div className="flex items-end gap-1 h-40 overflow-x-auto pb-2">
            {data.slice(-30).map((d) => (
              <div key={d.date} className="flex flex-col items-center gap-0.5 min-w-[20px] flex-1" title={`${d.date}: ${d.present}/${d.total} present`}>
                <div className="w-full flex flex-col justify-end" style={{ height: '120px' }}>
                  <div className="w-full bg-green-500 rounded-t-sm" style={{ height: `${(d.present / max) * 100}%` }} />
                </div>
                <span className="text-[9px] text-gray-400 rotate-45 origin-left">{d.date.slice(5)}</span>
              </div>
            ))}
          </div>
        )}
        <div className="flex gap-4 mt-2 text-xs text-gray-500">
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-green-500 inline-block" /> Present</span>
        </div>
      </CardBody>
    </Card>
  );
}

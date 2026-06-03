'use client';
import { useEffect, useState } from 'react';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import api from '@/lib/api';

interface MonthData { month: string; collected: number; pending: number; }

export default function RevenueChart() {
  const [data, setData] = useState<MonthData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/payments/summary?months=6')
      .then((r) => setData(r.data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const max = Math.max(...data.map((d) => d.collected + d.pending), 1);

  return (
    <Card>
      <CardHeader>
        <h3 className="font-semibold text-gray-800">Revenue (last 6 months)</h3>
      </CardHeader>
      <CardBody>
        {loading ? (
          <div className="h-40 flex items-center justify-center text-gray-400 text-sm">Loading…</div>
        ) : data.length === 0 ? (
          <div className="h-40 flex items-center justify-center text-gray-400 text-sm">No data</div>
        ) : (
          <div className="flex items-end gap-2 h-40 overflow-x-auto pb-2">
            {data.map((d) => (
              <div key={d.month} className="flex flex-col items-center gap-1 flex-1 min-w-[36px]">
                <div className="w-full flex flex-col justify-end gap-0.5" style={{ height: '110px' }}>
                  <div className="w-full bg-indigo-500 rounded-sm" title={`Collected ₹${d.collected}`}
                    style={{ height: `${(d.collected / max) * 100}%` }} />
                  <div className="w-full bg-yellow-400 rounded-sm" title={`Pending ₹${d.pending}`}
                    style={{ height: `${(d.pending / max) * 100}%` }} />
                </div>
                <span className="text-[10px] text-gray-400">{d.month}</span>
              </div>
            ))}
          </div>
        )}
        <div className="flex gap-4 mt-2 text-xs text-gray-500">
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-indigo-500 inline-block" /> Collected</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-yellow-400 inline-block" /> Pending</span>
        </div>
      </CardBody>
    </Card>
  );
}

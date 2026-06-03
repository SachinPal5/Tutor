import type { AttendanceRecord } from '@/types';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';

interface Props { records: AttendanceRecord[]; studentName?: string; }

export default function AttendanceReport({ records, studentName }: Props) {
  const total = records.length;
  const counts = { present: 0, absent: 0, late: 0, excused: 0 };
  records.forEach((r) => { counts[r.status] = (counts[r.status] ?? 0) + 1; });
  const pct = total ? Math.round(((counts.present + counts.late) / total) * 100) : 0;
  const bars = [
    { label: 'Present', count: counts.present, color: 'bg-green-500' },
    { label: 'Absent',  count: counts.absent,  color: 'bg-red-500' },
    { label: 'Late',    count: counts.late,    color: 'bg-yellow-400' },
    { label: 'Excused', count: counts.excused, color: 'bg-blue-400' },
  ];
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-800">{studentName ? `${studentName} — Attendance` : 'Attendance Summary'}</h3>
          <span className="text-2xl font-bold text-indigo-600">{pct}%</span>
        </div>
        <p className="text-xs text-gray-500 mt-0.5">{total} total sessions</p>
      </CardHeader>
      <CardBody className="space-y-3">
        {bars.map((b) => (
          <div key={b.label}>
            <div className="flex justify-between text-xs text-gray-600 mb-1"><span>{b.label}</span><span>{b.count}</span></div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div className={`h-full rounded-full ${b.color}`} style={{ width: total ? `${(b.count/total)*100}%` : '0%' }} />
            </div>
          </div>
        ))}
      </CardBody>
    </Card>
  );
}

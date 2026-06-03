'use client';
import { clsx } from 'clsx';
import type { AttendanceRecord } from '@/types';

type AttStatus = AttendanceRecord['status'];
const opts: { value: AttStatus; label: string; base: string; sel: string }[] = [
  { value: 'present', label: 'P', base: 'bg-green-100 text-green-700 border-green-200',   sel: 'bg-green-500 text-white border-green-500' },
  { value: 'absent',  label: 'A', base: 'bg-red-100 text-red-700 border-red-200',         sel: 'bg-red-500 text-white border-red-500' },
  { value: 'late',    label: 'L', base: 'bg-yellow-100 text-yellow-700 border-yellow-200', sel: 'bg-yellow-500 text-white border-yellow-500' },
  { value: 'excused', label: 'E', base: 'bg-blue-100 text-blue-700 border-blue-200',      sel: 'bg-blue-500 text-white border-blue-500' },
];

interface Row { student_id: string; student_name: string; status: AttStatus; }
interface Props { rows: Row[]; onChange: (studentId: string, status: AttStatus) => void; }

export default function AttendanceMarker({ rows, onChange }: Props) {
  return (
    <div className="space-y-1">
      {rows.map((row) => (
        <div key={row.student_id} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-gray-50 border border-gray-100">
          <span className="text-sm font-medium text-gray-800 flex-1">{row.student_name}</span>
          <div className="flex gap-1">
            {opts.map((o) => (
              <button key={o.value} type="button" onClick={() => onChange(row.student_id, o.value)}
                className={clsx('w-8 h-8 rounded-lg border text-xs font-bold transition-all', row.status === o.value ? o.sel : o.base)}
                title={o.value}>{o.label}</button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

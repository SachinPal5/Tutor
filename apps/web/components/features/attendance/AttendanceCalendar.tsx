'use client';
import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';
import type { AttendanceRecord } from '@/types';

const COLOR: Record<string, string> = { present: 'bg-green-500 text-white', absent: 'bg-red-500 text-white', late: 'bg-yellow-400 text-white', excused: 'bg-blue-400 text-white' };
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DAYS = ['Su','Mo','Tu','We','Th','Fr','Sa'];
const iso = (y: number, m: number, d: number) => `${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;

interface Props { records: AttendanceRecord[]; onSelectDate?: (date: string) => void; }

export default function AttendanceCalendar({ records, onSelectDate }: Props) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const map = Object.fromEntries(records.map((r) => [r.date, r.status]));
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayStr = iso(now.getFullYear(), now.getMonth(), now.getDate());

  const prev = () => month === 0 ? (setMonth(11), setYear(y => y-1)) : setMonth(m => m-1);
  const next = () => month === 11 ? (setMonth(0), setYear(y => y+1)) : setMonth(m => m+1);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 select-none">
      <div className="flex items-center justify-between mb-3">
        <button onClick={prev} className="p-1 hover:bg-gray-100 rounded-lg"><ChevronLeft size={16} /></button>
        <span className="font-semibold text-gray-800 text-sm">{MONTHS[month]} {year}</span>
        <button onClick={next} className="p-1 hover:bg-gray-100 rounded-lg"><ChevronRight size={16} /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center mb-1">
        {DAYS.map((d) => <span key={d} className="text-xs text-gray-400 font-medium py-1">{d}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {Array.from({ length: firstDay }).map((_, i) => <span key={`e${i}`} />)}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1, date = iso(year, month, day), status = map[date];
          return (
            <button key={day} onClick={() => onSelectDate?.(date)}
              className={clsx('w-8 h-8 mx-auto rounded-full text-xs font-medium flex items-center justify-center transition-colors',
                date === todayStr && 'ring-2 ring-indigo-400',
                status ? COLOR[status] : 'hover:bg-gray-100 text-gray-700')}>
              {day}
            </button>
          );
        })}
      </div>
      <div className="flex gap-3 mt-3 flex-wrap">
        {[['present','bg-green-500'],['absent','bg-red-500'],['late','bg-yellow-400'],['excused','bg-blue-400']].map(([s,c]) => (
          <span key={s} className="flex items-center gap-1 text-xs text-gray-500 capitalize">
            <span className={clsx('w-2.5 h-2.5 rounded-full', c)} />{s}
          </span>
        ))}
      </div>
    </div>
  );
}

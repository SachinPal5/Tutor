'use client';
import { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { Save, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { PageSpinner } from '@/components/ui/Spinner';

interface Teacher { id: string; full_name: string; subject: string; }
interface AttRecord { teacher_id: string; date: string; status: string; teacher_name?: string; }

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const STATUS_OPTIONS = ['present', 'absent', 'late', 'half_day'];
const statusVariant: Record<string, 'green'|'red'|'yellow'|'gray'> = {
  present: 'green', absent: 'red', late: 'yellow', half_day: 'gray',
};
const today = new Date();

function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

export default function TeacherAttendancePage() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [selectedTeacher, setSelectedTeacher] = useState('');
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [records, setRecords] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/teachers?limit=100').then((r) => {
      const list = r.data.data ?? r.data;
      setTeachers(list);
      if (list.length > 0) setSelectedTeacher(list[0].id);
    }).catch(() => {});
  }, []);

  const loadAttendance = useCallback(() => {
    if (!selectedTeacher) return;
    setLoading(true);
    const from = `${year}-${String(month + 1).padStart(2, '0')}-01`;
    const lastDay = daysInMonth(year, month);
    const to = `${year}-${String(month + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
    api.get(`/teacher-attendance?teacher_id=${selectedTeacher}&from_date=${from}&to_date=${to}`)
      .then((r) => {
        const map: Record<string, string> = {};
        (r.data as AttRecord[]).forEach((rec) => {
          map[rec.date.slice(0, 10)] = rec.status;
        });
        setRecords(map);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selectedTeacher, year, month]);

  useEffect(() => { loadAttendance(); }, [loadAttendance]);

  function setDay(dateStr: string, status: string) {
    setRecords((prev) => ({ ...prev, [dateStr]: status }));
  }

  async function save() {
    if (!selectedTeacher) return;
    setSaving(true);
    const recordsToSave = Object.entries(records).map(([date, status]) => ({
      teacher_id: selectedTeacher, date, status,
    }));
    if (!recordsToSave.length) { setSaving(false); return; }
    try {
      await api.post('/teacher-attendance/bulk', { records: recordsToSave });
      toast.success('Attendance saved');
    } catch { toast.error('Failed to save'); }
    finally { setSaving(false); }
  }

  const numDays = daysInMonth(year, month);
  const days = Array.from({ length: numDays }, (_, i) => {
    const d = i + 1;
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const dow = new Date(year, month, d).getDay();
    return { d, dateStr, dow };
  });

  const summary = {
    present: Object.values(records).filter((s) => s === 'present').length,
    absent: Object.values(records).filter((s) => s === 'absent').length,
    late: Object.values(records).filter((s) => s === 'late').length,
    half_day: Object.values(records).filter((s) => s === 'half_day').length,
  };

  if (!teachers.length) return <PageSpinner />;

  return (
    <div className="p-6 max-w-5xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Teacher Attendance</h1>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <select
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm min-w-[180px]"
          value={selectedTeacher}
          onChange={(e) => setSelectedTeacher(e.target.value)}
        >
          {teachers.map((t) => <option key={t.id} value={t.id}>{t.full_name}</option>)}
        </select>
        <div className="flex items-center gap-2">
          <button onClick={() => { if (month === 0) { setMonth(11); setYear(y => y - 1); } else setMonth(m => m - 1); }}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"><ChevronLeft size={16} /></button>
          <span className="font-medium text-gray-800 min-w-[120px] text-center">{MONTHS[month]} {year}</span>
          <button onClick={() => { if (month === 11) { setMonth(0); setYear(y => y + 1); } else setMonth(m => m + 1); }}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"><ChevronRight size={16} /></button>
        </div>
        <Button size="sm" onClick={save} loading={saving}><Save size={14} /> Save</Button>
      </div>

      {/* Summary */}
      <div className="flex gap-3 mb-5">
        {Object.entries(summary).map(([k, v]) => (
          <div key={k} className="bg-white border border-gray-100 rounded-xl px-4 py-2 text-center shadow-sm">
            <p className="text-lg font-bold text-gray-900">{v}</p>
            <p className="text-xs text-gray-500 capitalize">{k.replace('_', ' ')}</p>
          </div>
        ))}
      </div>

      {loading ? <PageSpinner /> : (
        <div className="grid grid-cols-7 gap-2">
          {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d) => (
            <div key={d} className="text-center text-xs font-medium text-gray-400 pb-1">{d}</div>
          ))}
          {/* Empty offset */}
          {Array.from({ length: days[0].dow }).map((_, i) => <div key={`e${i}`} />)}
          {days.map(({ d, dateStr, dow }) => {
            const st = records[dateStr];
            const isSunday = dow === 0;
            return (
              <div
                key={dateStr}
                className={`rounded-xl border p-1.5 text-center cursor-pointer transition-all ${
                  isSunday ? 'border-gray-100 bg-gray-50 opacity-60 pointer-events-none' :
                  st === 'present' ? 'border-green-300 bg-green-50' :
                  st === 'absent' ? 'border-red-300 bg-red-50' :
                  st === 'late' ? 'border-yellow-300 bg-yellow-50' :
                  st === 'half_day' ? 'border-gray-300 bg-gray-100' :
                  'border-gray-100 bg-white hover:border-indigo-200'
                }`}
              >
                <p className="text-xs font-medium text-gray-600 mb-1">{d}</p>
                {isSunday ? (
                  <p className="text-[10px] text-gray-400">Off</p>
                ) : (
                  <select
                    className="w-full text-[10px] border-0 bg-transparent focus:outline-none cursor-pointer"
                    value={st ?? ''}
                    onChange={(e) => setDay(dateStr, e.target.value)}
                  >
                    <option value="">—</option>
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1).replace('_', ' ')}</option>
                    ))}
                  </select>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

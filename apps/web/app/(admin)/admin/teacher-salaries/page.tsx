'use client';
import { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { Plus, CheckCircle, Trash2, IndianRupee } from 'lucide-react';
import api from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { PageSpinner } from '@/components/ui/Spinner';
import { Select } from '@/components/ui/Select';

interface TeacherSalary {
  id: string;
  teacher_id: string;
  teacher_name: string;
  subject: string;
  month: number;
  year: number;
  base_salary: string;
  bonus: string;
  deductions: string;
  net_salary: string;
  status: 'pending' | 'paid';
  paid_date?: string;
  notes?: string;
}

interface Teacher { id: string; full_name: string; subject: string; }

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const now = new Date();

export default function TeacherSalariesPage() {
  const [salaries, setSalaries] = useState<TeacherSalary[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [filterYear, setFilterYear] = useState(String(now.getFullYear()));
  const [filterMonth, setFilterMonth] = useState('');
  const [form, setForm] = useState({
    teacher_id: '', month: String(now.getMonth() + 1), year: String(now.getFullYear()),
    base_salary: '', bonus: '0', deductions: '0', notes: '',
  });
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    const params = new URLSearchParams({ year: filterYear });
    if (filterMonth) params.set('month', filterMonth);
    api.get(`/teacher-salaries?${params}`)
      .then((r) => setSalaries(r.data.data ?? r.data))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, [filterYear, filterMonth]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    api.get('/teachers?limit=100').then((r) => setTeachers(r.data.data ?? r.data)).catch(() => {});
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.teacher_id || !form.base_salary) { toast.error('Teacher and base salary required'); return; }
    setSaving(true);
    try {
      await api.post('/teacher-salaries', {
        teacher_id: form.teacher_id,
        month: parseInt(form.month),
        year: parseInt(form.year),
        base_salary: parseFloat(form.base_salary),
        bonus: parseFloat(form.bonus) || 0,
        deductions: parseFloat(form.deductions) || 0,
        notes: form.notes || undefined,
      });
      toast.success('Salary record saved');
      setShowForm(false);
      load();
    } catch (err) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      toast.error(msg ?? 'Failed to save');
    } finally { setSaving(false); }
  }

  async function markPaid(id: string) {
    try {
      await api.patch(`/teacher-salaries/${id}/mark-paid`);
      toast.success('Marked as paid');
      load();
    } catch { toast.error('Failed'); }
  }

  async function remove(id: string) {
    if (!confirm('Delete this salary record?')) return;
    try {
      await api.delete(`/teacher-salaries/${id}`);
      toast.success('Deleted');
      load();
    } catch { toast.error('Failed'); }
  }

  const totalPending = salaries.filter((s) => s.status === 'pending').reduce((sum, s) => sum + parseFloat(s.net_salary), 0);
  const totalPaid = salaries.filter((s) => s.status === 'paid').reduce((sum, s) => sum + parseFloat(s.net_salary), 0);

  if (loading) return <PageSpinner />;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Teacher Salaries</h1>
          <p className="text-sm text-gray-500">Pending: ₹{totalPending.toLocaleString()} · Paid: ₹{totalPaid.toLocaleString()}</p>
        </div>
        <Button size="sm" onClick={() => setShowForm(true)}><Plus size={16} /> Add Record</Button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-6">
        <select
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
          value={filterYear}
          onChange={(e) => setFilterYear(e.target.value)}
        >
          {[2024, 2025, 2026].map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
        <select
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
          value={filterMonth}
          onChange={(e) => setFilterMonth(e.target.value)}
        >
          <option value="">All Months</option>
          {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
        </select>
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-5 mb-6">
          <h3 className="font-semibold text-gray-800 mb-4">Add Salary Record</h3>
          <form onSubmit={submit} className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs font-medium text-gray-700 mb-1">Teacher *</label>
              <select
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.teacher_id}
                onChange={(e) => setForm({ ...form, teacher_id: e.target.value })}
                required
              >
                <option value="">Select teacher...</option>
                {teachers.map((t) => <option key={t.id} value={t.id}>{t.full_name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Month</label>
              <select
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.month}
                onChange={(e) => setForm({ ...form, month: e.target.value })}
              >
                {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Year</label>
              <select
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
              >
                {[2024, 2025, 2026].map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <Input label="Base Salary (₹) *" type="number" value={form.base_salary} onChange={(e) => setForm({ ...form, base_salary: e.target.value })} />
            <Input label="Bonus (₹)" type="number" value={form.bonus} onChange={(e) => setForm({ ...form, bonus: e.target.value })} />
            <Input label="Deductions (₹)" type="number" value={form.deductions} onChange={(e) => setForm({ ...form, deductions: e.target.value })} />
            <div className="col-span-2 sm:col-span-3">
              <Input label="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>
            <div className="col-span-2 sm:col-span-3 flex gap-2">
              <Button type="submit" loading={saving}>Save Record</Button>
              <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
            </div>
          </form>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
              <th className="pb-2 pr-4 font-medium">Teacher</th>
              <th className="pb-2 pr-4 font-medium">Period</th>
              <th className="pb-2 pr-4 font-medium">Base</th>
              <th className="pb-2 pr-4 font-medium">Bonus</th>
              <th className="pb-2 pr-4 font-medium">Deductions</th>
              <th className="pb-2 pr-4 font-medium">Net</th>
              <th className="pb-2 pr-4 font-medium">Status</th>
              <th className="pb-2 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {salaries.map((s) => (
              <tr key={s.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="py-3 pr-4 font-medium text-gray-900">{s.teacher_name}</td>
                <td className="py-3 pr-4 text-gray-600">{MONTHS[s.month - 1]} {s.year}</td>
                <td className="py-3 pr-4 text-gray-600">₹{parseFloat(s.base_salary).toLocaleString()}</td>
                <td className="py-3 pr-4 text-green-600">+₹{parseFloat(s.bonus).toLocaleString()}</td>
                <td className="py-3 pr-4 text-red-500">-₹{parseFloat(s.deductions).toLocaleString()}</td>
                <td className="py-3 pr-4 font-semibold text-gray-900">₹{parseFloat(s.net_salary).toLocaleString()}</td>
                <td className="py-3 pr-4">
                  <Badge variant={s.status === 'paid' ? 'green' : 'yellow'}>{s.status}</Badge>
                </td>
                <td className="py-3">
                  <div className="flex items-center gap-2">
                    {s.status === 'pending' && (
                      <button onClick={() => markPaid(s.id)} title="Mark Paid"
                        className="text-green-600 hover:text-green-800 p-1 rounded hover:bg-green-50 transition-colors">
                        <CheckCircle size={16} />
                      </button>
                    )}
                    <button onClick={() => remove(s.id)} title="Delete"
                      className="text-red-400 hover:text-red-600 p-1 rounded hover:bg-red-50 transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {salaries.length === 0 && (
              <tr><td colSpan={8} className="text-center text-gray-400 py-10">No salary records for this period</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

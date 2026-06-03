'use client';
import { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { Phone, Mail, MessageSquare, Trash2 } from 'lucide-react';
import api from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { PageSpinner } from '@/components/ui/Spinner';
import { Select } from '@/components/ui/Select';

interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  class_interest?: string;
  subject_interest?: string;
  message?: string;
  status: 'new' | 'contacted' | 'enrolled' | 'closed';
  admin_notes?: string;
  created_at: string;
}

const statusVariant: Record<string, 'blue' | 'yellow' | 'green' | 'gray'> = {
  new: 'blue', contacted: 'yellow', enrolled: 'green', closed: 'gray',
};

export default function EnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [selected, setSelected] = useState<Enquiry | null>(null);
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    const params = filter ? `?status=${filter}` : '';
    api.get(`/enquiries${params}`)
      .then((r) => setEnquiries(r.data.data ?? r.data))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  function openDetail(e: Enquiry) {
    setSelected(e);
    setNotes(e.admin_notes ?? '');
    setStatus(e.status);
  }

  async function saveUpdate() {
    if (!selected) return;
    setSaving(true);
    try {
      await api.patch(`/enquiries/${selected.id}`, { status, admin_notes: notes });
      toast.success('Updated');
      setSelected(null);
      load();
    } catch { toast.error('Failed to update'); }
    finally { setSaving(false); }
  }

  async function remove(id: string) {
    if (!confirm('Delete this enquiry?')) return;
    try {
      await api.delete(`/enquiries/${id}`);
      toast.success('Deleted');
      load();
    } catch { toast.error('Failed'); }
  }

  if (loading) return <PageSpinner />;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Enquiries</h1>
          <p className="text-sm text-gray-500">{enquiries.length} total leads</p>
        </div>
        <div className="flex gap-2">
          {(['', 'new', 'contacted', 'enrolled', 'closed'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                filter === s ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-indigo-50'
              }`}
            >
              {s === '' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold text-lg">{selected.name}</h3>
                <p className="text-sm text-gray-500">{new Date(selected.created_at).toLocaleDateString()}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-700 text-xl">×</button>
            </div>
            <div className="space-y-1.5 text-sm">
              <p className="flex items-center gap-2"><Phone size={13} /> {selected.phone}</p>
              <p className="flex items-center gap-2"><Mail size={13} /> {selected.email}</p>
              {selected.class_interest && <p><span className="text-gray-500">Class:</span> {selected.class_interest}</p>}
              {selected.message && <p className="flex items-start gap-2"><MessageSquare size={13} className="mt-0.5 flex-shrink-0" /> {selected.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
              <Select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                options={[
                  { value: 'new', label: 'New' },
                  { value: 'contacted', label: 'Contacted' },
                  { value: 'enrolled', label: 'Enrolled' },
                  { value: 'closed', label: 'Closed' },
                ]}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Admin Notes</label>
              <textarea
                className="w-full border border-gray-200 rounded-lg p-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-300"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add notes about this lead..."
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={saveUpdate} loading={saving} className="flex-1">Save</Button>
              <Button variant="ghost" onClick={() => setSelected(null)} className="flex-1">Cancel</Button>
            </div>
          </div>
        </div>
      )}

      {/* List */}
      <div className="grid grid-cols-1 gap-3">
        {enquiries.map((e) => (
          <div key={e.id} className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-4 hover:border-indigo-200 transition-colors">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <p className="font-semibold text-gray-900">{e.name}</p>
                <Badge variant={statusVariant[e.status] ?? 'gray'}>{e.status}</Badge>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-gray-500">
                <span className="flex items-center gap-1"><Phone size={11} />{e.phone}</span>
                <span className="flex items-center gap-1"><Mail size={11} />{e.email}</span>
                {e.class_interest && <span>Class: {e.class_interest}</span>}
                <span>{new Date(e.created_at).toLocaleDateString()}</span>
              </div>
              {e.message && <p className="text-xs text-gray-400 mt-1 truncate">{e.message}</p>}
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Button size="sm" variant="ghost" onClick={() => openDetail(e)}>Update</Button>
              <button onClick={() => remove(e.id)} className="text-red-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition-colors">
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
        {enquiries.length === 0 && (
          <div className="text-center py-16 text-gray-400">No enquiries yet</div>
        )}
      </div>
    </div>
  );
}

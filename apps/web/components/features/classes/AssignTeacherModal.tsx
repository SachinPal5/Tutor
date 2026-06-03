'use client';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import SearchableDropdown from '@/components/features/shared/SearchableDropdown';
import api from '@/lib/api';
import type { Teacher } from '@/types';

interface Props { open: boolean; onClose: () => void; classId: string; onSuccess?: () => void; }

export default function AssignTeacherModal({ open, onClose, classId, onSuccess }: Props) {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) api.get('/teachers?limit=200').then((r) => setTeachers(r.data.data ?? [])).catch(() => {});
  }, [open]);

  async function assign() {
    if (!selectedId) return;
    setLoading(true);
    try {
      await api.post(`/classes/${classId}/teachers`, { teacher_id: selectedId });
      toast.success('Teacher assigned');
      onSuccess?.(); onClose(); setSelectedId('');
    } catch (e: unknown) {
      toast.error((e as { response?: { data?: { error?: string } } })?.response?.data?.error ?? 'Assignment failed');
    } finally { setLoading(false); }
  }

  return (
    <Modal open={open} onClose={onClose} title="Assign Teacher" size="sm">
      <div className="space-y-4">
        <SearchableDropdown
          label="Select Teacher"
          options={teachers.map((t) => ({ value: t.id, label: `${t.full_name} — ${t.subject ?? 'No subject'}` }))}
          value={selectedId} onChange={setSelectedId} placeholder="Search teachers…"
        />
        <div className="flex gap-3">
          <Button onClick={assign} loading={loading} disabled={!selectedId}>Assign</Button>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
        </div>
      </div>
    </Modal>
  );
}

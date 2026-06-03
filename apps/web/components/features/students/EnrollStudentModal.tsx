'use client';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import SearchableDropdown from '@/components/features/shared/SearchableDropdown';
import api from '@/lib/api';
import type { Student } from '@/types';

interface Props {
  open: boolean;
  onClose: () => void;
  classId: string;
  onSuccess?: () => void;
}

export default function EnrollStudentModal({ open, onClose, classId, onSuccess }: Props) {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      api.get('/students?limit=200').then((r) => setStudents(r.data.data ?? [])).catch(() => {});
    }
  }, [open]);

  async function enroll() {
    if (!selectedId) return;
    setLoading(true);
    try {
      await api.post(`/classes/${classId}/enroll`, { student_id: selectedId });
      toast.success('Student enrolled');
      onSuccess?.(); onClose(); setSelectedId('');
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { error?: string } } })?.response?.data?.error ?? 'Enrollment failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  const options = students.map((s) => ({ value: s.id, label: `${s.full_name} (${s.email})` }));

  return (
    <Modal open={open} onClose={onClose} title="Enroll Student" size="sm">
      <div className="space-y-4">
        <SearchableDropdown label="Select Student" options={options} value={selectedId} onChange={setSelectedId} placeholder="Search students…" />
        <div className="flex gap-3">
          <Button onClick={enroll} loading={loading} disabled={!selectedId}>Enroll</Button>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
        </div>
      </div>
    </Modal>
  );
}

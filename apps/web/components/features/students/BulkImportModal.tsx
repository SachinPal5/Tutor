'use client';
import { useState } from 'react';
import { Upload, Download } from 'lucide-react';
import { toast } from 'sonner';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import api from '@/lib/api';

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const TEMPLATE_HEADERS = 'full_name,email,phone,school_name,board,medium,parent_name,parent_phone,address,date_of_birth';

export default function BulkImportModal({ open, onClose, onSuccess }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<{ success: number; failed: number; errors: string[] } | null>(null);

  function downloadTemplate() {
    const blob = new Blob([TEMPLATE_HEADERS + '\n'], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'students_template.csv'; a.click();
    URL.revokeObjectURL(url);
  }

  async function handleImport() {
    if (!file) return;
    setLoading(true);
    try {
      const text = await file.text();
      const lines = text.trim().split('\n');
      const headers = lines[0].split(',').map((h) => h.trim());
      const rows = lines.slice(1).map((line) => {
        const vals = line.split(',').map((v) => v.trim());
        return Object.fromEntries(headers.map((h, i) => [h, vals[i] ?? '']));
      });

      let success = 0; const errors: string[] = [];
      for (const row of rows) {
        try {
          await api.post('/students', row);
          success++;
        } catch (e: unknown) {
          const msg = (e as { response?: { data?: { error?: string } } })?.response?.data?.error ?? 'Unknown error';
          errors.push(`${row.email}: ${msg}`);
        }
      }
      setResults({ success, failed: errors.length, errors });
      if (success > 0) { onSuccess?.(); toast.success(`${success} student(s) imported`); }
    } catch {
      toast.error('Failed to parse CSV');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Bulk Import Students" size="md">
      <div className="space-y-4">
        <div className="flex items-center justify-between bg-gray-50 rounded-lg p-3 text-sm text-gray-600">
          <span>Download the CSV template first</span>
          <Button variant="ghost" size="sm" onClick={downloadTemplate}>
            <Download size={14} /> Template
          </Button>
        </div>

        <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl p-6 cursor-pointer hover:border-indigo-400 transition-colors">
          <Upload size={24} className="text-gray-400 mb-2" />
          <span className="text-sm text-gray-600">{file ? file.name : 'Click to select CSV file'}</span>
          <input type="file" accept=".csv" className="hidden" onChange={(e) => { setFile(e.target.files?.[0] ?? null); setResults(null); }} />
        </label>

        {results && (
          <div className="bg-gray-50 rounded-lg p-3 text-sm space-y-1">
            <p className="text-green-700 font-medium">✓ {results.success} imported</p>
            {results.failed > 0 && <p className="text-red-700 font-medium">✗ {results.failed} failed</p>}
            {results.errors.slice(0, 5).map((e, i) => <p key={i} className="text-red-600 text-xs">{e}</p>)}
          </div>
        )}

        <div className="flex gap-3">
          <Button onClick={handleImport} loading={loading} disabled={!file}>Import</Button>
          <Button variant="secondary" onClick={onClose}>Close</Button>
        </div>
      </div>
    </Modal>
  );
}

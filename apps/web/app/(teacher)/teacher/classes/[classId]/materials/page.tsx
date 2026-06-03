'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { toast } from 'sonner';
import Link from 'next/link';
import { ArrowLeft, Download } from 'lucide-react';
import api from '@/lib/api';
import type { Material } from '@/types';
import { Button } from '@/components/ui/Button';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { PageSpinner } from '@/components/ui/Spinner';
import { FileUpload } from '@/components/ui/FileUpload';
import { useUpload } from '@/hooks/useUpload';
import { Input } from '@/components/ui/Input';

export default function TeacherMaterialsPage() {
  const { classId } = useParams<{ classId: string }>();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const { upload, uploading } = useUpload();

  async function loadMaterials() {
    setLoading(true);
    api.get('/materials', { params: { class_id: classId } })
      .then((r) => setMaterials(r.data.data ?? r.data))
      .finally(() => setLoading(false));
  }

  useEffect(() => { loadMaterials(); }, [classId]);

  async function handleUpload() {
    if (!file || !title) { toast.error('Title and file required'); return; }
    const fd = new FormData();
    fd.append('file', file);
    fd.append('title', title);
    fd.append('class_id', classId);
    try {
      await upload('/materials', fd);
      toast.success('Material uploaded');
      setTitle(''); setFile(null);
      loadMaterials();
    } catch { toast.error('Upload failed'); }
  }

  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <Link href={`/teacher/classes/${classId}`}><Button variant="ghost" size="sm"><ArrowLeft size={16} /> Back</Button></Link>
        <h1 className="text-2xl font-bold text-gray-900">Class Materials</h1>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6 space-y-3 max-w-md">
        <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <FileUpload accept=".pdf,.doc,.docx,.ppt,.pptx" onChange={setFile} label={file ? file.name : 'Upload file'} />
        <Button loading={uploading} onClick={handleUpload}>Upload</Button>
      </div>
      {loading ? <PageSpinner /> : (
        <Table>
          <Thead><Tr><Th>Title</Th><Th>File</Th><Th>Date</Th><Th>Download</Th></Tr></Thead>
          <Tbody>
            {materials.map((m) => (
              <Tr key={m.id}>
                <Td className="font-medium">{m.title}</Td>
                <Td>{m.file_name ?? '—'}</Td>
                <Td>{new Date(m.created_at).toLocaleDateString()}</Td>
                <Td>
                  {m.file_url && (
                    <a href={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '')}${m.file_url}`} target="_blank" rel="noreferrer">
                      <Button variant="ghost" size="sm"><Download size={14} /></Button>
                    </a>
                  )}
                </Td>
              </Tr>
            ))}
            {materials.length === 0 && <Tr><Td colSpan={4} className="text-center text-gray-400 py-8">No materials uploaded</Td></Tr>}
          </Tbody>
        </Table>
      )}
    </div>
  );
}

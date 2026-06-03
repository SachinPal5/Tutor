'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useUpload } from '@/hooks/useUpload';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { Card, CardBody } from '@/components/ui/Card';
import { FileUpload } from '@/components/ui/FileUpload';

export default function UploadLecturePage() {
  const router = useRouter();
  const { upload, uploading, progress } = useUpload();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState('');
  const [isFree, setIsFree] = useState(false);
  const [file, setFile] = useState<File | null>(null);

  async function handleSubmit() {
    if (!title || !file) { toast.error('Title and video file required'); return; }
    const fd = new FormData();
    fd.append('video', file);
    fd.append('title', title);
    fd.append('description', description);
    if (duration) fd.append('duration_minutes', duration);
    fd.append('is_free', String(isFree));
    try {
      await upload('/lectures', fd);
      toast.success('Lecture uploaded');
      router.push('/teacher/lectures');
    } catch { toast.error('Upload failed'); }
  }

  return (
    <div className="p-6 max-w-xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/teacher/lectures"><Button variant="ghost" size="sm"><ArrowLeft size={16} /> Back</Button></Link>
        <h1 className="text-2xl font-bold text-gray-900">Upload Lecture</h1>
      </div>
      <Card>
        <CardBody className="space-y-4">
          <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Textarea label="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
          <Input label="Duration (minutes)" type="number" value={duration} onChange={(e) => setDuration(e.target.value)} />
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input type="checkbox" checked={isFree} onChange={(e) => setIsFree(e.target.checked)} className="rounded" />
            Free lecture
          </label>
          <FileUpload accept="video/*" onChange={setFile} label={file ? file.name : 'Upload video'} />
          {uploading && <p className="text-sm text-indigo-600">Uploading... {progress}%</p>}
          <Button loading={uploading} onClick={handleSubmit}>Upload Lecture</Button>
        </CardBody>
      </Card>
    </div>
  );
}

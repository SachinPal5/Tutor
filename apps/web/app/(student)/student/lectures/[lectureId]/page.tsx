'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import type { Lecture } from '@/types';
import { Button } from '@/components/ui/Button';
import { Card, CardBody } from '@/components/ui/Card';
import { PageSpinner } from '@/components/ui/Spinner';

export default function StudentLecturePlayerPage() {
  const { lectureId } = useParams<{ lectureId: string }>();
  const [lecture, setLecture] = useState<Lecture | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  useEffect(() => {
    api.get(`/lectures/${lectureId}`).then((r) => {
      setLecture(r.data);
      if (r.data.is_free && r.data.video_url) {
        setVideoUrl(`${process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '')}${r.data.video_url}`);
      } else {
        api.get(`/lectures/${lectureId}/video-url`).then((sr) => setVideoUrl(sr.data.url)).catch(() => {});
      }
    }).catch(() => toast.error('Lecture not found'));
  }, [lectureId]);

  if (!lecture) return <PageSpinner />;

  return (
    <div className="p-6 max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/student/lectures"><Button variant="ghost" size="sm"><ArrowLeft size={16} /> Back</Button></Link>
        <h1 className="text-2xl font-bold text-gray-900">{lecture.title}</h1>
      </div>
      {videoUrl ? (
        <video controls className="w-full rounded-xl border border-gray-200 mb-4" src={videoUrl}>
          Your browser does not support video.
        </video>
      ) : (
        <Card className="mb-4">
          <CardBody className="text-center text-gray-500 py-12">Loading video...</CardBody>
        </Card>
      )}
      {lecture.description && <p className="text-gray-600 text-sm">{lecture.description}</p>}
    </div>
  );
}

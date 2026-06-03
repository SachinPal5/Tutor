import Link from 'next/link';
import { Play, Clock } from 'lucide-react';
import type { Lecture } from '@/types';
import { Card, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface Props { lecture: Lecture; basePath?: string; }

export default function LectureCard({ lecture, basePath = '/student/lectures' }: Props) {
  return (
    <Card>
      <CardBody className="flex items-start gap-4">
        <div className="w-11 h-11 rounded-xl bg-indigo-100 flex items-center justify-center shrink-0">
          <Play size={20} className="text-indigo-600" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <p className="font-semibold text-gray-900 truncate">{lecture.title}</p>
            <Badge variant={lecture.is_free ? 'green' : 'indigo'}>{lecture.is_free ? 'Free' : 'Premium'}</Badge>
          </div>
          {lecture.description && <p className="text-xs text-gray-500 line-clamp-2">{lecture.description}</p>}
          {lecture.duration_minutes && (
            <p className="text-xs text-gray-400 flex items-center gap-1 mt-1"><Clock size={11} /> {lecture.duration_minutes} min</p>
          )}
        </div>
        <Link href={`${basePath}/${lecture.id}`}><Button variant="ghost" size="sm">Watch</Button></Link>
      </CardBody>
    </Card>
  );
}

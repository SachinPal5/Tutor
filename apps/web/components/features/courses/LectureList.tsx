import type { Lecture } from '@/types';
import LectureCard from '@/components/features/lectures/LectureCard';
import { PageSpinner } from '@/components/ui/Spinner';

interface Props { lectures: Lecture[]; loading?: boolean; basePath?: string; }

export default function LectureList({ lectures, loading, basePath }: Props) {
  if (loading) return <PageSpinner />;
  if (lectures.length === 0) return <p className="text-center text-gray-400 py-8">No lectures yet</p>;
  return (
    <div className="space-y-3">
      {lectures.map((l) => <LectureCard key={l.id} lecture={l} basePath={basePath} />)}
    </div>
  );
}

import type { Course } from '@/types';
import CourseCard from './CourseCard';
import { PageSpinner } from '@/components/ui/Spinner';

interface Props { courses: Course[]; loading?: boolean; basePath?: string; onDelete?: (id: string) => void; }

export default function CourseList({ courses, loading, basePath, onDelete }: Props) {
  if (loading) return <PageSpinner />;
  if (courses.length === 0) return <p className="text-center text-gray-400 py-12">No courses found</p>;
  return (
    <div className="space-y-3">
      {courses.map((c) => <CourseCard key={c.id} course={c} basePath={basePath} onDelete={onDelete} />)}
    </div>
  );
}

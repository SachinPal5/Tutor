'use client';
import Link from 'next/link';
import { useCourses } from '@/hooks/useCourses';
import { Card, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { PageSpinner } from '@/components/ui/Spinner';

export default function StudentCoursesPage() {
  const { courses, loading } = useCourses({ limit: 100 });

  if (loading) return <PageSpinner />;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Courses</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {courses.map((c) => (
          <Card key={c.id}>
            <CardBody className="space-y-2">
              <h3 className="font-semibold text-gray-900">{c.title}</h3>
              {c.subject && <p className="text-sm text-gray-500">{c.subject}</p>}
              <p className="text-sm font-medium text-indigo-600">{c.price ? `₹${c.price}` : 'Free'}</p>
              <Link href={`/student/courses/${c.id}`}>
                <Button variant="secondary" size="sm" className="w-full mt-2">View Course</Button>
              </Link>
            </CardBody>
          </Card>
        ))}
        {courses.length === 0 && <p className="text-gray-500 col-span-3">No courses available</p>}
      </div>
    </div>
  );
}

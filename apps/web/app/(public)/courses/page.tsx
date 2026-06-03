'use client';
import { useState } from 'react';
import { useCourses } from '@/hooks/useCourses';
import { Card, CardBody } from '@/components/ui/Card';
import { PageSpinner } from '@/components/ui/Spinner';

export default function PublicCoursesPage() {
  const [page, setPage] = useState(1);
  const perPage = 9;
  const { courses, loading } = useCourses({ limit: 200 });

  const publishedCourses = courses.filter((c) => c.is_published);
  const totalPages = Math.max(1, Math.ceil(publishedCourses.length / perPage));
  const pageCourses = publishedCourses.slice((page - 1) * perPage, page * perPage);

  if (loading) return <PageSpinner />;

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Our Courses</h1>
        <p className="text-gray-500 mt-2">Browse available courses without login. Sign in to enroll and access student-only materials.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {pageCourses.map((c) => (
          <Card key={c.id}>
            <CardBody className="space-y-2">
              <h3 className="font-semibold text-lg text-gray-900">{c.title}</h3>
              {c.subject && <p className="text-sm text-gray-500">{c.subject}</p>}
              {c.description && <p className="text-sm text-gray-600 line-clamp-2">{c.description}</p>}
              <p className="text-indigo-600 font-medium">{c.price ? `₹${c.price}` : 'Free'}</p>
            </CardBody>
          </Card>
        ))}
        {pageCourses.length === 0 && <p className="text-gray-500 col-span-3">No courses available yet.</p>}
      </div>

      {publishedCourses.length > perPage && (
        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            disabled={page === 1}
            className="px-4 py-2 rounded-full border border-gray-300 text-sm text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <span className="text-sm text-gray-600">Page {page} of {totalPages}</span>
          <button
            type="button"
            onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 rounded-full border border-gray-300 text-sm text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

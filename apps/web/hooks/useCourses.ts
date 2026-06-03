'use client';
import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import type { Course } from '@/types';

export function useCourses(params?: { page?: number; limit?: number; search?: string; publicOnly?: boolean }) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const endpoint = params?.publicOnly ? '/courses/public' : '/courses';
      const queryParams = { ...params };
      delete queryParams.publicOnly;
      const res = await api.get(endpoint, { params: queryParams });
      setCourses(res.data.data ?? res.data);
      setTotal(res.data.total ?? res.data.length);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load courses');
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(params)]);

  useEffect(() => { fetch(); }, [fetch]);

  return { courses, total, loading, error, refetch: fetch };
}

'use client';
import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import type { Student } from '@/types';

export function useStudents(params?: { page?: number; limit?: number; search?: string }) {
  const [students, setStudents] = useState<Student[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/students', { params });
      setStudents(res.data.data ?? res.data);
      setTotal(res.data.total ?? res.data.length);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Failed to load students';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(params)]);

  useEffect(() => { fetch(); }, [fetch]);

  return { students, total, loading, error, refetch: fetch };
}

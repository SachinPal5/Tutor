'use client';
import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import type { Teacher } from '@/types';

export function useTeachers(params?: { page?: number; limit?: number; search?: string }) {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/teachers', { params });
      setTeachers(res.data.data ?? res.data);
      setTotal(res.data.total ?? res.data.length);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load teachers');
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(params)]);

  useEffect(() => { fetch(); }, [fetch]);

  return { teachers, total, loading, error, refetch: fetch };
}

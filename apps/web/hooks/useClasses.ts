'use client';
import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import type { Class } from '@/types';

export function useClasses(params?: { page?: number; limit?: number; search?: string }) {
  const [classes, setClasses] = useState<Class[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/classes', { params });
      setClasses(res.data.data ?? res.data);
      setTotal(res.data.total ?? res.data.length);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load classes');
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(params)]);

  useEffect(() => { fetch(); }, [fetch]);

  return { classes, total, loading, error, refetch: fetch };
}

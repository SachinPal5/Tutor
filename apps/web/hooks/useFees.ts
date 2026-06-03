'use client';
import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import type { Fee } from '@/types';

export function useFees(params?: { page?: number; limit?: number; status?: string; student_id?: string; class_id?: string }) {
  const [fees, setFees] = useState<Fee[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/fees', { params });
      setFees(res.data.data ?? res.data);
      setTotal(res.data.total ?? res.data.length);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load fees');
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(params)]);

  useEffect(() => { fetch(); }, [fetch]);

  return { fees, total, loading, error, refetch: fetch };
}

'use client';
import { useState, useEffect } from 'react';
import { getTokenPayload, clearAuthCookie } from '@/lib/api';

export function useAuth() {
  const [user, setUser] = useState<{ userId: string; role: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const payload = getTokenPayload();
    setUser(payload);
    setLoading(false);
  }, []);

  function logout() {
    clearAuthCookie();
    window.location.href = '/auth/login';
  }

  return { user, loading, logout };
}

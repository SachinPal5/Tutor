'use client';
import { useState, useCallback } from 'react';
import api from '@/lib/api';
import type { AttendanceRecord } from '@/types';

export function useAttendance() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAttendance = useCallback(async (classId: string, date: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/attendance/${classId}`, { params: { date } });
      setRecords(res.data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load attendance');
    } finally {
      setLoading(false);
    }
  }, []);

  const markAttendance = useCallback(async (classId: string, date: string, attendanceRecords: { student_id: string; status: string }[]) => {
    const res = await api.post('/attendance', { class_id: classId, date, records: attendanceRecords });
    return res.data;
  }, []);

  return { records, loading, error, fetchAttendance, markAttendance };
}

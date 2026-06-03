import { Suspense } from 'react';
import { AttendanceClient } from './AttendanceClient';
import { PageSpinner } from '@/components/ui/Spinner';

export default function AttendancePage() {
  return (
    <Suspense fallback={<PageSpinner />}>
      <AttendanceClient />
    </Suspense>
  );
}

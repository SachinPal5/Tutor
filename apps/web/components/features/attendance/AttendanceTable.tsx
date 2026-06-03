import type { AttendanceRecord } from '@/types';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import StatusBadge from '@/components/features/shared/StatusBadge';

interface Props { records: AttendanceRecord[]; showDate?: boolean; }

export default function AttendanceTable({ records, showDate }: Props) {
  return (
    <Table>
      <Thead>
        <Tr><Th>Student</Th>{showDate && <Th>Date</Th>}<Th>Status</Th></Tr>
      </Thead>
      <Tbody>
        {records.map((r) => (
          <Tr key={`${r.student_id}-${r.date}`}>
            <Td className="font-medium">{r.student_name ?? r.student_id}</Td>
            {showDate && <Td className="text-gray-500">{r.date}</Td>}
            <Td><StatusBadge status={r.status} /></Td>
          </Tr>
        ))}
        {records.length === 0 && (
          <Tr><Td colSpan={showDate ? 3 : 2} className="text-center text-gray-400 py-8">No records</Td></Tr>
        )}
      </Tbody>
    </Table>
  );
}

import type { Fee } from '@/types';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import StatusBadge from '@/components/features/shared/StatusBadge';

interface Props {
  fees: Fee[];
  onCollect?: (fee: Fee) => void;
}

export default function FeeTable({ fees, onCollect }: Props) {
  return (
    <Table>
      <Thead>
        <Tr><Th>Student</Th><Th>Type</Th><Th>Amount</Th><Th>Due Date</Th><Th>Status</Th>{onCollect && <Th>Actions</Th>}</Tr>
      </Thead>
      <Tbody>
        {fees.map((f) => (
          <Tr key={f.id}>
            <Td className="font-medium">{f.student_name ?? f.student_id}</Td>
            <Td className="capitalize">{f.fee_type}</Td>
            <Td>₹{f.amount.toLocaleString()}</Td>
            <Td className="text-gray-500">{f.due_date}</Td>
            <Td><StatusBadge status={f.status} /></Td>
            {onCollect && (
              <Td>
                {f.status !== 'paid' && (
                  <Button size="sm" variant="ghost" onClick={() => onCollect(f)}>Collect</Button>
                )}
              </Td>
            )}
          </Tr>
        ))}
        {fees.length === 0 && (
          <Tr><Td colSpan={onCollect ? 6 : 5} className="text-center text-gray-400 py-8">No fees found</Td></Tr>
        )}
      </Tbody>
    </Table>
  );
}

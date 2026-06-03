import type { Payment } from '@/types';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

const methodLabel: Record<string, string> = {
  cash: 'Cash', upi: 'UPI', bank_transfer: 'Bank Transfer', cheque: 'Cheque', other: 'Other',
};

interface Props {
  payments: Payment[];
  onViewReceipt?: (payment: Payment) => void;
}

export default function PaymentTable({ payments, onViewReceipt }: Props) {
  return (
    <Table>
      <Thead>
        <Tr><Th>Student</Th><Th>Amount</Th><Th>Method</Th><Th>Reference</Th><Th>Date</Th>{onViewReceipt && <Th>Receipt</Th>}</Tr>
      </Thead>
      <Tbody>
        {payments.map((p) => (
          <Tr key={p.id}>
            <Td className="font-medium">{p.student_name ?? p.student_id}</Td>
            <Td className="font-semibold text-green-700">₹{p.amount.toLocaleString()}</Td>
            <Td><Badge variant="blue">{methodLabel[p.payment_method] ?? p.payment_method}</Badge></Td>
            <Td className="text-gray-500 text-xs">{p.reference_number ?? '—'}</Td>
            <Td className="text-gray-500">{new Date(p.created_at).toLocaleDateString()}</Td>
            {onViewReceipt && (
              <Td><Button variant="ghost" size="sm" onClick={() => onViewReceipt(p)}>Receipt</Button></Td>
            )}
          </Tr>
        ))}
        {payments.length === 0 && (
          <Tr><Td colSpan={onViewReceipt ? 6 : 5} className="text-center text-gray-400 py-8">No payments found</Td></Tr>
        )}
      </Tbody>
    </Table>
  );
}

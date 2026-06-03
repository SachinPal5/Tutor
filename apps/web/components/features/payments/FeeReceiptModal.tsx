'use client';
import { useRef } from 'react';
import { Printer } from 'lucide-react';
import type { Payment } from '@/types';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';

const methodLabel: Record<string, string> = {
  cash: 'Cash', upi: 'UPI', bank_transfer: 'Bank Transfer', cheque: 'Cheque', other: 'Other',
};

interface Props { open: boolean; onClose: () => void; payment: Payment | null; }

export default function FeeReceiptModal({ open, onClose, payment }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  function print() {
    if (!ref.current) return;
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(`<html><head><title>Receipt</title></head><body>${ref.current.innerHTML}</body></html>`);
    win.document.close(); win.print();
  }

  if (!payment) return null;

  return (
    <Modal open={open} onClose={onClose} title="Payment Receipt" size="sm">
      <div ref={ref} className="border border-gray-200 rounded-lg p-5 space-y-3 text-sm">
        <div className="text-center mb-4">
          <p className="text-lg font-bold text-gray-900">KGT Smart Learner</p>
          <p className="text-xs text-gray-500">Official Payment Receipt</p>
        </div>
        <div className="grid grid-cols-2 gap-y-2">
          {[
            ['Receipt ID', payment.id.slice(0, 8).toUpperCase()],
            ['Student', payment.student_name ?? payment.student_id],
            ['Amount', `₹${payment.amount.toLocaleString()}`],
            ['Method', methodLabel[payment.payment_method]],
            ['Reference', payment.reference_number ?? '—'],
            ['Date', new Date(payment.created_at).toLocaleDateString()],
          ].map(([label, val]) => (
            <><span key={`l-${label}`} className="text-gray-500">{label}</span><span key={`v-${label}`} className="font-medium text-gray-900">{val}</span></>
          ))}
        </div>
        {payment.notes && <p className="text-xs text-gray-500 border-t border-gray-100 pt-2">{payment.notes}</p>}
      </div>
      <div className="flex gap-3 mt-4">
        <Button onClick={print} className="flex items-center gap-2"><Printer size={15} /> Print</Button>
        <Button variant="secondary" onClick={onClose}>Close</Button>
      </div>
    </Modal>
  );
}

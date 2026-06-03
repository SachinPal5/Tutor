import { Badge } from '@/components/ui/Badge';

const statusMap: Record<string, { variant: 'green' | 'red' | 'yellow' | 'blue' | 'gray' | 'indigo'; label: string }> = {
  // Attendance
  present:    { variant: 'green',  label: 'Present' },
  absent:     { variant: 'red',    label: 'Absent' },
  late:       { variant: 'yellow', label: 'Late' },
  excused:    { variant: 'blue',   label: 'Excused' },
  half_day:   { variant: 'yellow', label: 'Half Day' },
  // Fee / Payment
  paid:       { variant: 'green',  label: 'Paid' },
  pending:    { variant: 'yellow', label: 'Pending' },
  overdue:    { variant: 'red',    label: 'Overdue' },
  partial:    { variant: 'blue',   label: 'Partial' },
  // Admission
  approved:   { variant: 'green',  label: 'Approved' },
  rejected:   { variant: 'red',    label: 'Rejected' },
  waitlisted: { variant: 'yellow', label: 'Waitlisted' },
  // Enquiry
  new:        { variant: 'indigo', label: 'New' },
  contacted:  { variant: 'blue',   label: 'Contacted' },
  enrolled:   { variant: 'green',  label: 'Enrolled' },
  closed:     { variant: 'gray',   label: 'Closed' },
  // Salary
  // Active / Inactive
  active:     { variant: 'green',  label: 'Active' },
  inactive:   { variant: 'red',    label: 'Inactive' },
};

interface Props {
  status: string;
  className?: string;
}

export default function StatusBadge({ status, className }: Props) {
  const entry = statusMap[status.toLowerCase()];
  if (!entry) return <Badge variant="gray" className={className}>{status}</Badge>;
  return <Badge variant={entry.variant} className={className}>{entry.label}</Badge>;
}

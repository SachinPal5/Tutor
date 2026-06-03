import type { Student } from '@/types';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';

interface Props {
  student: Student;
}

function Row({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <div className="flex gap-2 py-1.5 border-b border-gray-50 last:border-0">
      <span className="text-sm text-gray-500 w-36 shrink-0">{label}</span>
      <span className="text-sm text-gray-900">{value}</span>
    </div>
  );
}

export default function StudentDetail({ student }: Props) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-4">
          <Avatar src={student.avatar_url} name={student.full_name ?? 'S'} size="lg" />
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{student.full_name}</h2>
            <p className="text-sm text-gray-500">{student.email}</p>
            <Badge variant={student.is_active ? 'green' : 'red'} className="mt-1">
              {student.is_active ? 'Active' : 'Inactive'}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardBody>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Personal</p>
            <Row label="Roll Number" value={student.roll_number} />
            <Row label="Phone" value={student.phone} />
            <Row label="Date of Birth" value={student.date_of_birth} />
            <Row label="Address" value={student.address} />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Academic</p>
            <Row label="School" value={student.school_name} />
            <Row label="Board" value={student.board} />
            <Row label="Medium" value={student.medium} />
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mt-4 mb-2">Parent / Guardian</p>
            <Row label="Parent Name" value={student.parent_name} />
            <Row label="Parent Phone" value={student.parent_phone} />
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

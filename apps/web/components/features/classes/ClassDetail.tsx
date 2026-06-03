import type { Class } from '@/types';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

interface Props { cls: Class; }
function Row({ label, value }: { label: string; value?: string | number | null }) {
  if (value === null || value === undefined || value === '') return null;
  return (
    <div className="flex gap-2 py-1.5 border-b border-gray-50 last:border-0">
      <span className="text-sm text-gray-500 w-36 shrink-0">{label}</span>
      <span className="text-sm text-gray-900">{value}</span>
    </div>
  );
}
export default function ClassDetail({ cls }: Props) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-gray-900">{cls.name}</h2>
          <Badge variant={cls.is_active ? 'green' : 'red'}>{cls.is_active ? 'Active' : 'Inactive'}</Badge>
        </div>
        {cls.description && <p className="text-sm text-gray-500 mt-1">{cls.description}</p>}
      </CardHeader>
      <CardBody>
        <div className="grid grid-cols-2 gap-x-8">
          <div><Row label="Grade" value={cls.grade} /><Row label="Section" value={cls.section} /><Row label="Academic Year" value={cls.academic_year} /><Row label="Medium" value={cls.medium} /></div>
          <div><Row label="Max Students" value={cls.max_students} /><Row label="Enrolled" value={cls.student_count} /><Row label="Teachers" value={cls.teacher_count} /></div>
        </div>
      </CardBody>
    </Card>
  );
}

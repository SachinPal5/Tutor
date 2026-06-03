import { FileText, Download, ExternalLink } from 'lucide-react';
import type { Material } from '@/types';
import { Card, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface Props { material: Material; }

export default function MaterialCard({ material }: Props) {
  return (
    <Card>
      <CardBody className="flex items-start gap-4">
        <div className="w-11 h-11 rounded-xl bg-green-100 flex items-center justify-center shrink-0">
          <FileText size={20} className="text-green-600" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <p className="font-semibold text-gray-900 truncate">{material.title}</p>
            <Badge variant={material.is_public ? 'green' : 'indigo'}>{material.is_public ? 'Public' : 'Private'}</Badge>
          </div>
          {material.description && <p className="text-xs text-gray-500 line-clamp-2">{material.description}</p>}
          {material.file_name && <p className="text-xs text-gray-400 mt-1">{material.file_name}</p>}
        </div>
        <div className="flex gap-2 shrink-0">
          {material.file_url && (
            <>
              <a href={material.file_url} download target="_blank" rel="noopener noreferrer">
                <Button variant="ghost" size="sm"><Download size={14} /></Button>
              </a>
              <a href={material.file_url} target="_blank" rel="noopener noreferrer">
                <Button variant="ghost" size="sm"><ExternalLink size={14} /></Button>
              </a>
            </>
          )}
        </div>
      </CardBody>
    </Card>
  );
}

'use client';
import { useEffect } from 'react';
import { X, Download, ExternalLink } from 'lucide-react';

interface Props {
  title: string;
  fileUrl: string;
  onClose: () => void;
}

export default function PDFViewerModal({ title, fileUrl, onClose }: Props) {
  // Resolve absolute URL
  const absoluteUrl = fileUrl.startsWith('http')
    ? fileUrl
    : `${process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '')}${fileUrl}`;

  const viewerUrl = `https://docs.google.com/viewer?url=${encodeURIComponent(absoluteUrl)}&embedded=true`;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/80" onClick={(e) => e.target === e.currentTarget && onClose()}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-gray-900 text-white shrink-0">
        <span className="font-medium text-sm truncate max-w-xs">{title}</span>
        <div className="flex items-center gap-3 ml-4">
          <a
            href={absoluteUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 text-xs bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors"
          >
            <ExternalLink size={13} /> Open in new tab
          </a>
          <a
            href={absoluteUrl}
            download
            className="flex items-center gap-1.5 text-xs bg-indigo-600 hover:bg-indigo-700 px-3 py-1.5 rounded-lg transition-colors"
          >
            <Download size={13} /> Download
          </a>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/20 transition-colors">
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Viewer */}
      <div className="flex-1 bg-gray-800">
        <iframe
          src={viewerUrl}
          className="w-full h-full border-0"
          title={title}
          allow="fullscreen"
        />
      </div>
    </div>
  );
}

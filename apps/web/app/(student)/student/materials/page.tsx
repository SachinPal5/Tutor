'use client';
import { useEffect, useState } from 'react';
import { Download, BookOpen, Search, FileText, Eye } from 'lucide-react';
import api from '@/lib/api';
import type { Material } from '@/types';
import { PageSpinner } from '@/components/ui/Spinner';

const SUBJECTS = ['All', 'Maths', 'Science', 'English', 'Hindi', 'Gujarati', 'Social Science', 'Physics', 'Chemistry', 'Biology'];

export default function StudentMaterialsPage() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [subject, setSubject] = useState('All');
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    api.get('/materials?limit=200')
      .then((r) => setMaterials(r.data.data ?? r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = materials.filter((m) => {
    const matchSearch = !search || m.title.toLowerCase().includes(search.toLowerCase());
    const matchSubject = subject === 'All' || m.title.toLowerCase().includes(subject.toLowerCase()) || m.description?.toLowerCase().includes(subject.toLowerCase());
    return matchSearch && matchSubject;
  });

  function getFileUrl(m: Material) {
    if (!m.file_url) return null;
    return `${process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '')}${m.file_url}`;
  }

  if (loading) return <PageSpinner />;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Study Materials</h1>
      <p className="text-sm text-gray-500 mb-6">Access and download your class notes and study PDFs</p>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="pl-8 pr-4 py-2 border border-gray-200 rounded-lg text-sm w-full focus:outline-none focus:ring-2 focus:ring-indigo-300"
            placeholder="Search notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {SUBJECTS.map((s) => (
            <button
              key={s}
              onClick={() => setSubject(s)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                subject === s ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-indigo-50'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* PDF Preview Modal */}
      {preview && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-4xl h-[85vh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-3 border-b">
              <span className="font-semibold text-gray-800">PDF Preview</span>
              <button onClick={() => setPreview(null)} className="text-gray-500 hover:text-gray-800 text-xl font-bold">×</button>
            </div>
            <iframe src={preview} className="flex-1 rounded-b-2xl" title="PDF Preview" />
          </div>
        </div>
      )}

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <FileText size={40} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">No materials found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((m) => {
            const url = getFileUrl(m);
            return (
              <div key={m.id} className="bg-white border border-gray-200 rounded-xl p-5 hover:border-indigo-300 hover:shadow-sm transition-all">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-9 h-9 bg-indigo-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <BookOpen size={16} className="text-indigo-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 text-sm leading-snug truncate">{m.title}</h3>
                    {m.description && <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{m.description}</p>}
                  </div>
                </div>
                <p className="text-xs text-gray-400 mb-3">{new Date(m.created_at).toLocaleDateString()}</p>
                {url && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => setPreview(url)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-gray-50 text-gray-700 text-xs font-medium rounded-lg hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                    >
                      <Eye size={13} /> Read
                    </button>
                    <a
                      href={url}
                      download
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-indigo-600 text-white text-xs font-medium rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                      <Download size={13} /> Download
                    </a>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

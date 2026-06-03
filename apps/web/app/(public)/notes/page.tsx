'use client';
import { useEffect, useState } from 'react';
import { BookOpen, Download, Search, FileText } from 'lucide-react';
import api from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import type { Material } from '@/types';

const CLASSES = ['All', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12'];

export default function PublicNotesPage() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedClass, setSelectedClass] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const { user } = useAuth();
  const perPage = 9;

  useEffect(() => {
    api.get('/materials?limit=200&is_public=true')
      .then((r) => setMaterials((r.data.data ?? r.data).filter((m: Material) => m.is_public)))
      .catch(() => setMaterials([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = materials.filter((m) => {
    const matchSearch = !search || m.title.toLowerCase().includes(search.toLowerCase());
    const matchClass = selectedClass === 'All' || (m as unknown as { class_name?: string }).class_name === selectedClass;
    return matchSearch && matchClass;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const currentMaterials = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Free Study Notes</h1>
        <p className="text-gray-500">Browse class-wise notes and study materials — login to download premium PDFs.</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            placeholder="Search notes by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {CLASSES.map((cls) => (
            <button
              key={cls}
              onClick={() => setSelectedClass(cls)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                selectedClass === cls
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-indigo-50 hover:text-indigo-600'
              }`}
            >
              {cls}
            </button>
          ))}
        </div>
      </div>

      {/* Notes Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-32 bg-gray-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <FileText size={40} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">No notes available yet.</p>
          <p className="text-sm text-gray-400 mt-1">Check back soon or login for premium content.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {currentMaterials.map((m) => {
            const fileUrl = m.file_url
              ? `${process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '')}${m.file_url}`
              : null;
            return (
              <div key={m.id} className="group bg-white border border-gray-200 rounded-2xl p-5 hover:border-indigo-300 hover:shadow-md transition-all">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <BookOpen size={18} className="text-indigo-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 text-sm leading-snug mb-1 truncate">{m.title}</h3>
                    {m.description && <p className="text-xs text-gray-500 line-clamp-2 mb-2">{m.description}</p>}
                    <p className="text-xs text-gray-400">{new Date(m.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
                {fileUrl && (
                  user ? (
                    <a
                      href={fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      download
                      className="mt-3 flex items-center justify-center gap-2 w-full py-2 bg-indigo-50 text-indigo-700 text-xs font-medium rounded-lg hover:bg-indigo-100 transition-colors group-hover:bg-indigo-600 group-hover:text-white"
                    >
                      <Download size={13} /> Download PDF
                    </a>
                  ) : (
                    <a
                      href="/auth/login"
                      className="mt-3 flex items-center justify-center gap-2 w-full py-2 bg-gray-100 text-gray-700 text-xs font-medium rounded-lg hover:bg-gray-200 transition-colors"
                    >
                      <Download size={13} /> Login to download
                    </a>
                  )
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* CTA for login */}
      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            disabled={page === 1}
            className="px-4 py-2 rounded-full border border-gray-300 text-sm text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <span className="text-sm text-gray-600">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 rounded-full border border-gray-300 text-sm text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}

      <div className="mt-14 bg-gradient-to-r from-indigo-600 to-purple-700 rounded-3xl p-8 text-center text-white">
        <h3 className="text-2xl font-bold mb-2">Want More Content?</h3>
        <p className="text-indigo-100 mb-6">Login to access premium notes, video lectures, and personalised study plans.</p>
        <div className="flex justify-center gap-4">
          <a href="/auth/login" className="bg-white text-indigo-700 font-semibold px-6 py-2.5 rounded-xl hover:bg-indigo-50 transition-colors">
            Student Login
          </a>
          {/* TODO: Replace with your Google Form URL */}
          <a href="https://forms.gle/your-admission-form" target="_blank" rel="noreferrer" className="bg-white/20 text-white font-semibold px-6 py-2.5 rounded-xl hover:bg-white/30 transition-colors">
            Apply Now ↗
          </a>
        </div>
      </div>
    </div>
  );
}

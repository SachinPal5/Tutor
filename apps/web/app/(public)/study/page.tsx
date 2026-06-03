'use client';
import { useEffect, useState, useCallback } from 'react';
import { ChevronDown, ChevronRight, BookOpen, FileText, Play, Link2, Search, Download } from 'lucide-react';
import api from '@/lib/api';
import type { Class, Subject, Chapter, ChapterContent, Material } from '@/types';
import PDFViewerModal from '@/components/features/study/PDFViewerModal';
import YouTubeEmbed from '@/components/features/study/YouTubeEmbed';
import ResourceLinkCard from '@/components/features/study/ResourceLinkCard';
import { useAuth } from '@/hooks/useAuth';

const ADMISSION_FORM_URL = 'https://forms.gle/your-admission-form';
const BOARDS = ['All', 'CBSE', 'ICSE', 'GSEB', 'SSC', 'OTHER'] as const;
const MEDIUMS = ['All', 'English', 'Hindi', 'Gujarati', 'Other'] as const;
const PRESET_FILTERS = [
  { label: 'CBSE English', board: 'CBSE', medium: 'English' },
  { label: 'GSEB Gujarati', board: 'GSEB', medium: 'Gujarati' },
  { label: 'Hindi Medium', board: 'All', medium: 'Hindi' },
  { label: 'Gujarati Medium', board: 'All', medium: 'Gujarati' },
];

// ─── helpers ────────────────────────────────────────────────────────────────

function isYouTubeUrl(url: string) {
  return url.includes('youtube.com') || url.includes('youtu.be');
}

function getApiBase() {
  return process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') ?? '';
}

// ─── sub-components ──────────────────────────────────────────────────────────

function ContentSkeleton() {
  return (
    <div className="space-y-3 animate-pulse">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="h-16 bg-gray-100 rounded-xl" />
      ))}
    </div>
  );
}

function EmptyChapter() {
  return (
    <div className="text-center py-16">
      <BookOpen size={40} className="mx-auto text-gray-300 mb-3" />
      <p className="text-gray-500 font-medium">No content yet</p>
      <p className="text-sm text-gray-400 mt-1">Content will appear here once added by the teacher.</p>
    </div>
  );
}

// ─── main page ────────────────────────────────────────────────────────────────

export default function StudyPage() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [selectedClass, setSelectedClass] = useState<Class | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [expandedSubjects, setExpandedSubjects] = useState<Set<string>>(new Set());
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null);
  const [content, setContent] = useState<ChapterContent | null>(null);
  const [loadingClasses, setLoadingClasses] = useState(true);
  const [loadingTree, setLoadingTree] = useState(false);
  const [loadingContent, setLoadingContent] = useState(false);
  const [loadingPublicMaterials, setLoadingPublicMaterials] = useState(true);
  const [publicMaterials, setPublicMaterials] = useState<Material[]>([]);
  const [pdfViewer, setPdfViewer] = useState<{ title: string; url: string } | null>(null);
  const [search, setSearch] = useState('');
  const [selectedBoard, setSelectedBoard] = useState<typeof BOARDS[number]>('All');
  const [selectedMedium, setSelectedMedium] = useState<typeof MEDIUMS[number]>('All');
  const { user } = useAuth();
  const canDownload = Boolean(user);

  // Load classes
  useEffect(() => {
    api.get('/study/classes')
      .then((r) => {
        const cls: Class[] = r.data.data ?? [];
        setClasses(cls);
        if (cls.length) setSelectedClass(cls[0]);
      })
      .catch(() => setClasses([]))
      .finally(() => setLoadingClasses(false));
  }, []);

  useEffect(() => {
    api.get('/materials/public?limit=6')
      .then((r) => {
        const list: Material[] = r.data.data ?? [];
        setPublicMaterials(list);
      })
      .catch(() => setPublicMaterials([]))
      .finally(() => setLoadingPublicMaterials(false));
  }, []);

  function matchBoard(cls: Class, board: typeof BOARDS[number]) {
    if (board === 'All') return true;
    const needle = board.toLowerCase();
    return [cls.name, cls.grade, cls.section, cls.description]
      .filter(Boolean)
      .some((value) => value?.toLowerCase().includes(needle));
  }

  const filteredClasses = classes.filter((cls) => {
    const boardMatches = matchBoard(cls, selectedBoard);
    const mediumMatches = selectedMedium === 'All' || cls.medium === selectedMedium;
    return boardMatches && mediumMatches;
  });

  useEffect(() => {
    if (!filteredClasses.length) {
      setSelectedClass(null);
      return;
    }
    if (!selectedClass || !filteredClasses.some((cls) => cls.id === selectedClass.id)) {
      setSelectedClass(filteredClasses[0]);
    }
  }, [filteredClasses, selectedClass]);

  // Load subject tree when class changes
  useEffect(() => {
    if (!selectedClass) return;
    setLoadingTree(true);
    setSubjects([]);
    setExpandedSubjects(new Set());
    setSelectedChapter(null);
    setContent(null);
    api.get(`/study/tree?class_id=${selectedClass.id}`)
      .then((r) => {
        const data: Subject[] = r.data.data ?? [];
        setSubjects(data);
        // Auto-expand first subject
        if (data.length) setExpandedSubjects(new Set([data[0].id]));
      })
      .catch(() => setSubjects([]))
      .finally(() => setLoadingTree(false));
  }, [selectedClass]);

  // Load chapter content
  const loadChapter = useCallback((chapter: Chapter) => {
    setSelectedChapter(chapter);
    setContent(null);
    setLoadingContent(true);
    api.get(`/study/chapter/${chapter.id}/content`)
      .then((r) => setContent(r.data.data))
      .catch(() => setContent({ materials: [], lectures: [], links: [] }))
      .finally(() => setLoadingContent(false));
  }, []);

  function toggleSubject(id: string) {
    setExpandedSubjects((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  // Filter subjects/chapters by search
  const filteredSubjects = search
    ? subjects.map((s) => ({
        ...s,
        chapters: (s.chapters ?? []).filter((c) =>
          c.name.toLowerCase().includes(search.toLowerCase())
        ),
      })).filter((s) => s.name.toLowerCase().includes(search.toLowerCase()) || s.chapters.length > 0)
    : subjects;

  const totalContent = content
    ? content.materials.length + content.lectures.length + content.links.length
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Study Materials</h1>
        <p className="text-gray-500 mt-1">Access class-wise notes, video lessons, and curated board resources in one organised library.</p>
        <div className="mt-4 text-sm text-gray-500 max-w-2xl">
          Choose your board and medium, open the chapter you need, and use our PDFs, lectures, and links for fast revision.
        </div>
      </div>

      <div className="mb-6">
        <p className="text-sm font-semibold text-gray-700 mb-3">Popular filters for fast access:</p>
        <div className="flex flex-wrap gap-2">
          {PRESET_FILTERS.map((filter) => (
            <button
              key={filter.label}
              type="button"
              onClick={() => {
                setSelectedBoard(filter.board as typeof BOARDS[number]);
                setSelectedMedium(filter.medium as typeof MEDIUMS[number]);
              }}
              className="px-3 py-2 rounded-full bg-indigo-50 text-indigo-700 text-sm font-medium hover:bg-indigo-100 transition-colors"
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { title: 'Choose board', text: 'Filter by CBSE, ICSE, GSEB, SSC and medium.' },
          { title: 'Select your class', text: 'Browse chapters inside each class and subject.' },
          { title: 'Open the content', text: 'Watch videos, read notes, and download PDFs easily.' },
        ].map((item) => (
          <div key={item.title} className="rounded-3xl border border-gray-200 bg-white p-4 text-sm text-gray-600 shadow-sm">
            <p className="font-semibold text-gray-900 mb-2">{item.title}</p>
            <p>{item.text}</p>
          </div>
        ))}
      </div>

      {/* Board / Medium filters */}
      <div className="mb-6 space-y-4">
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-sm font-semibold text-gray-700 min-w-max">Board:</span>
          {BOARDS.map((board) => (
            <button
              key={board}
              onClick={() => setSelectedBoard(board)}
              className={`px-3 py-2 rounded-full text-sm font-medium transition-all ${
                selectedBoard === board
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-indigo-50 hover:text-indigo-700'
              }`}
            >
              {board}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-sm font-semibold text-gray-700 min-w-max">Medium:</span>
          {MEDIUMS.map((medium) => (
            <button
              key={medium}
              onClick={() => setSelectedMedium(medium)}
              className={`px-3 py-2 rounded-full text-sm font-medium transition-all ${
                selectedMedium === medium
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-indigo-50 hover:text-indigo-700'
              }`}
            >
              {medium}
            </button>
          ))}
        </div>
      </div>
      {/* Class tabs */}
      {loadingClasses ? (
        <div className="flex gap-2 mb-6">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-9 w-24 bg-gray-100 rounded-full animate-pulse" />
          ))}
        </div>
      ) : filteredClasses.length > 0 ? (
        <div className="flex flex-wrap gap-2 mb-6">
          {filteredClasses.map((cls) => (
            <button
              key={cls.id}
              onClick={() => setSelectedClass(cls)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                selectedClass?.id === cls.id
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-600 hover:bg-indigo-50 hover:text-indigo-700'
              }`}
            >
              {cls.name}
            </button>
          ))}
        </div>
      ) : (
        <div className="mb-6 rounded-2xl border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-900">
          No classes match the selected board / medium yet. Try a different board or select “All” to view all class materials.
        </div>
      )}

      {classes.length === 0 && !loadingClasses && (
        <div className="text-center py-20">
          <BookOpen size={48} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">No classes available yet.</p>
          <p className="text-sm text-gray-400 mt-1">Content will be added soon. Check back later.</p>
        </div>
      )}

      {selectedClass && (
        <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6">
          {/* Left: Subject/Chapter tree */}
          <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden h-fit lg:sticky lg:top-6">
            {/* Search */}
            <div className="p-3 border-b border-gray-100">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  className="w-full pl-8 pr-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  placeholder="Search subjects / chapters..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="overflow-y-auto max-h-[70vh]">
              {loadingTree ? (
                <div className="p-4 space-y-2">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-8 bg-gray-100 rounded-lg animate-pulse" />
                  ))}
                </div>
              ) : filteredSubjects.length === 0 ? (
                <div className="p-6 text-center text-sm text-gray-400">
                  {search ? 'No matching subjects or chapters.' : 'No subjects added yet for this class.'}
                </div>
              ) : (
                <div className="p-2">
                  {filteredSubjects.map((subject) => {
                    const isExpanded = expandedSubjects.has(subject.id);
                    return (
                      <div key={subject.id} className="mb-1">
                        {/* Subject row */}
                        <button
                          onClick={() => toggleSubject(subject.id)}
                          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl hover:bg-indigo-50 transition-colors text-left group"
                        >
                          <span className="text-gray-400 group-hover:text-indigo-500 transition-colors">
                            {isExpanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                          </span>
                          <BookOpen size={14} className="text-indigo-500 shrink-0" />
                          <span className="text-sm font-semibold text-gray-800 flex-1 truncate">{subject.name}</span>
                          {subject.subject_code && (
                            <span className="text-xs text-gray-400 shrink-0">{subject.subject_code}</span>
                          )}
                        </button>

                        {/* Chapters list */}
                        {isExpanded && (
                          <div className="ml-6 mt-0.5 space-y-0.5">
                            {(subject.chapters ?? []).length === 0 ? (
                              <p className="px-3 py-2 text-xs text-gray-400 italic">No chapters yet</p>
                            ) : (
                              (subject.chapters ?? []).map((chapter) => {
                                const isActive = selectedChapter?.id === chapter.id;
                                const total = (chapter.material_count ?? 0) + (chapter.lecture_count ?? 0) + (chapter.link_count ?? 0);
                                return (
                                  <button
                                    key={chapter.id}
                                    onClick={() => loadChapter(chapter)}
                                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left transition-colors ${
                                      isActive
                                        ? 'bg-indigo-600 text-white'
                                        : 'hover:bg-gray-50 text-gray-700'
                                    }`}
                                  >
                                    <FileText size={13} className={isActive ? 'text-indigo-200' : 'text-gray-400'} />
                                    <span className="text-xs font-medium flex-1 truncate leading-snug">{chapter.name}</span>
                                    {total > 0 && (
                                      <span className={`text-xs shrink-0 ${isActive ? 'text-indigo-200' : 'text-gray-400'}`}>
                                        {total}
                                      </span>
                                    )}
                                  </button>
                                );
                              })
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right: Chapter content */}
          <div>
            {!selectedChapter ? (
              <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center">
                <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <BookOpen size={28} className="text-indigo-500" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Select a chapter</h3>
                <p className="text-sm text-gray-500">Click on any chapter in the left panel to view its PDFs, lectures, and resources.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Chapter header */}
                <div className="bg-white border border-gray-200 rounded-2xl p-5">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shrink-0">
                      <FileText size={18} className="text-white" />
                    </div>
                    <div>
                      <p className="text-xs text-indigo-600 font-medium mb-0.5">{selectedChapter.subject_name}</p>
                      <h2 className="text-lg font-bold text-gray-900">{selectedChapter.name}</h2>
                      {selectedChapter.description && (
                        <p className="text-sm text-gray-500 mt-1">{selectedChapter.description}</p>
                      )}
                      {!loadingContent && content && (
                        <p className="text-xs text-gray-400 mt-2">
                          {totalContent} item{totalContent !== 1 ? 's' : ''} available
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {loadingContent ? (
                  <div className="bg-white border border-gray-200 rounded-2xl p-6">
                    <ContentSkeleton />
                  </div>
                ) : content && totalContent === 0 ? (
                  <div className="bg-white border border-gray-200 rounded-2xl p-6">
                    <EmptyChapter />
                  </div>
                ) : content ? (
                  <>
                    {/* PDFs */}
                    {content.materials.length > 0 && (
                      <div className="bg-white border border-gray-200 rounded-2xl p-5">
                        <div className="flex items-center justify-between gap-3 mb-4">
                          <h3 className="flex items-center gap-2 text-sm font-bold text-gray-800 uppercase tracking-wider">
                            <FileText size={15} className="text-indigo-500" /> Study Notes & PDFs
                          </h3>
                          {!canDownload && (
                            <span className="text-xs text-gray-500">Login required to download PDFs.</span>
                          )}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {content.materials.map((m) => {
                            const fileUrl = m.file_url
                              ? (m.file_url.startsWith('http') ? m.file_url : `${getApiBase()}${m.file_url}`)
                              : null;
                            return (
                              <div key={m.id} className="flex items-start gap-3 p-3 border border-gray-100 rounded-xl hover:border-indigo-200 hover:bg-indigo-50/30 transition-all">
                                <div className="w-9 h-9 bg-red-50 rounded-lg flex items-center justify-center shrink-0">
                                  <FileText size={16} className="text-red-500" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-gray-900 truncate">{m.title}</p>
                                  {m.description && <p className="text-xs text-gray-500 truncate">{m.description}</p>}
                                  {fileUrl && (
                                    <div className="flex gap-2 mt-2 flex-wrap">
                                      <button
                                        onClick={() => setPdfViewer({ title: m.title, url: fileUrl })}
                                        className="text-xs bg-indigo-600 text-white px-2.5 py-1 rounded-md hover:bg-indigo-700 transition-colors"
                                      >
                                        View PDF
                                      </button>
                                      {canDownload ? (
                                        <a
                                          href={fileUrl}
                                          download
                                          className="text-xs bg-gray-100 text-gray-700 px-2.5 py-1 rounded-md hover:bg-gray-200 transition-colors"
                                        >
                                          Download
                                        </a>
                                      ) : (
                                        <a
                                          href="/auth/login"
                                          className="text-xs bg-gray-100 text-gray-700 px-2.5 py-1 rounded-md hover:bg-gray-200 transition-colors"
                                        >
                                          Login to download
                                        </a>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Video Lectures */}
                    {content.lectures.length > 0 && (
                      <div className="bg-white border border-gray-200 rounded-2xl p-5">
                        <h3 className="flex items-center gap-2 text-sm font-bold text-gray-800 uppercase tracking-wider mb-4">
                          <Play size={15} className="text-red-500" /> Video Lectures
                        </h3>
                        <div className="space-y-5">
                          {content.lectures.map((lec) => (
                            <div key={lec.id}>
                              <p className="text-sm font-semibold text-gray-800 mb-2">{lec.title}</p>
                              {lec.description && <p className="text-xs text-gray-500 mb-2">{lec.description}</p>}
                              {lec.video_url && isYouTubeUrl(lec.video_url) ? (
                                <YouTubeEmbed url={lec.video_url} title={lec.title} />
                              ) : lec.video_url ? (
                                <video
                                  src={lec.video_url.startsWith('http') ? lec.video_url : `${getApiBase()}${lec.video_url}`}
                                  controls
                                  className="w-full rounded-xl"
                                />
                              ) : null}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Resource links */}
                    {content.links.length > 0 && (
                      <div className="bg-white border border-gray-200 rounded-2xl p-5">
                        <h3 className="flex items-center gap-2 text-sm font-bold text-gray-800 uppercase tracking-wider mb-4">
                          <Link2 size={15} className="text-green-500" /> Resources & Links
                        </h3>
                        <div className="space-y-2">
                          {content.links.map((link) => (
                            <ResourceLinkCard key={link.id} link={link} />
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : null}
              </div>
            )}
          </div>
        </div>
      )}

      {!loadingPublicMaterials && publicMaterials.length > 0 && (
        <section className="mt-14">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-indigo-600">Shared Library</p>
              <h2 className="mt-2 text-2xl font-bold text-gray-900">Latest public study notes</h2>
              <p className="mt-1 text-sm text-gray-500 max-w-2xl">
                These files are served from the same study material library that students access after login. Create once and publish freely.
              </p>
            </div>
            <a
              href="/auth/login"
              className="inline-flex items-center rounded-full bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
            >
              Login for full access
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {publicMaterials.map((m) => {
              const fileUrl = m.file_url
                ? (m.file_url.startsWith('http') ? m.file_url : `${getApiBase()}${m.file_url}`)
                : null;
              return (
                <div key={m.id} className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm hover:border-indigo-300 transition-all">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-11 h-11 rounded-2xl bg-indigo-50 flex items-center justify-center">
                      <FileText size={18} className="text-indigo-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-gray-900 truncate">{m.title}</p>
                      {m.description && <p className="text-xs text-gray-500 truncate mt-1">{m.description}</p>}
                    </div>
                  </div>
                  <div className="space-y-2">
                    {fileUrl && (
                      <a
                        href={fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-indigo-50 hover:border-indigo-200 transition-colors"
                      >
                        <Download size={14} /> View file
                      </a>
                    )}
                    <p className="text-xs text-gray-400">Uploaded on {new Date(m.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* CTA */}
      {!loadingClasses && classes.length > 0 && (
        <div className="mt-14 bg-gradient-to-r from-indigo-600 to-purple-700 rounded-3xl p-8 text-center text-white">
          <h3 className="text-2xl font-bold mb-2">Want Full Access?</h3>
          <p className="text-indigo-100 mb-6">Login to unlock premium notes, video lectures, and personalised study plans.</p>
          <div className="flex justify-center gap-4 flex-wrap">
            <a href="/auth/login" className="bg-white text-indigo-700 font-semibold px-6 py-2.5 rounded-xl hover:bg-indigo-50 transition-colors">
              Student Login
            </a>
            <a href={ADMISSION_FORM_URL} target="_blank" rel="noreferrer" className="bg-white/20 text-white font-semibold px-6 py-2.5 rounded-xl hover:bg-white/30 transition-colors">
              Apply for Admission
            </a>
          </div>
        </div>
      )}

      {/* PDF Viewer Modal */}
      {pdfViewer && (
        <PDFViewerModal
          title={pdfViewer.title}
          fileUrl={pdfViewer.url}
          onClose={() => setPdfViewer(null)}
        />
      )}
    </div>
  );
}

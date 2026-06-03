'use client';
import { useEffect, useState } from 'react';
import { Plus, ChevronDown, ChevronRight, Trash2, Edit2, BookOpen, FileText, Link2, X, Youtube } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import type { Class, Subject, Chapter, ResourceLink } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';

const PLATFORM_OPTIONS = [
  { value: 'youtube',   label: 'YouTube' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'telegram',  label: 'Telegram' },
  { value: 'whatsapp',  label: 'WhatsApp' },
  { value: 'other',     label: 'Other' },
];

// ─── Subject Modal ────────────────────────────────────────────────────────────
function SubjectModal({ classId, existing, onClose, onSaved }: {
  classId: string; existing?: Subject | null;
  onClose: () => void; onSaved: () => void;
}) {
  const [name, setName] = useState(existing?.name ?? '');
  const [code, setCode] = useState(existing?.subject_code ?? '');
  const [order, setOrder] = useState(String(existing?.order_index ?? 0));
  const [loading, setLoading] = useState(false);

  async function save() {
    if (!name.trim()) return toast.error('Subject name is required');
    setLoading(true);
    try {
      if (existing) {
        await api.patch(`/subjects/${existing.id}`, { name: name.trim(), subject_code: code || null, order_index: Number(order) });
        toast.success('Subject updated');
      } else {
        await api.post('/subjects', { class_id: classId, name: name.trim(), subject_code: code || null, order_index: Number(order) });
        toast.success('Subject created');
      }
      onSaved();
    } catch (e: unknown) {
      toast.error((e as { response?: { data?: { error?: string } } })?.response?.data?.error ?? 'Failed');
    } finally { setLoading(false); }
  }

  return (
    <Modal open onClose={onClose} title={existing ? 'Edit Subject' : 'Add Subject'}>
      <div className="space-y-4">
        <Input label="Subject Name *" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Mathematics" />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Subject Code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. MATH" />
          <Input label="Display Order" type="number" value={order} onChange={(e) => setOrder(e.target.value)} min={0} />
        </div>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button loading={loading} onClick={save}>{existing ? 'Save' : 'Create'}</Button>
        </div>
      </div>
    </Modal>
  );
}

// ─── Chapter Modal ────────────────────────────────────────────────────────────
function ChapterModal({ subjectId, existing, onClose, onSaved }: {
  subjectId: string; existing?: Chapter | null;
  onClose: () => void; onSaved: () => void;
}) {
  const [name, setName] = useState(existing?.name ?? '');
  const [desc, setDesc] = useState(existing?.description ?? '');
  const [order, setOrder] = useState(String(existing?.order_index ?? 0));
  const [loading, setLoading] = useState(false);

  async function save() {
    if (!name.trim()) return toast.error('Chapter name is required');
    setLoading(true);
    try {
      if (existing) {
        await api.patch(`/chapters/${existing.id}`, { name: name.trim(), description: desc || null, order_index: Number(order) });
        toast.success('Chapter updated');
      } else {
        await api.post('/chapters', { subject_id: subjectId, name: name.trim(), description: desc || null, order_index: Number(order) });
        toast.success('Chapter created');
      }
      onSaved();
    } catch (e: unknown) {
      toast.error((e as { response?: { data?: { error?: string } } })?.response?.data?.error ?? 'Failed');
    } finally { setLoading(false); }
  }

  return (
    <Modal open onClose={onClose} title={existing ? 'Edit Chapter' : 'Add Chapter'}>
      <div className="space-y-4">
        <Input label="Chapter Name *" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Chapter 1: Algebra" />
        <Input label="Description" value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Optional short description" />
        <Input label="Display Order" type="number" value={order} onChange={(e) => setOrder(e.target.value)} min={0} />
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button loading={loading} onClick={save}>{existing ? 'Save' : 'Create'}</Button>
        </div>
      </div>
    </Modal>
  );
}

// ─── Resource Link Modal ──────────────────────────────────────────────────────
function LinkModal({ chapterId, subjectId, classId, existing, onClose, onSaved }: {
  chapterId?: string; subjectId?: string; classId?: string;
  existing?: ResourceLink | null; onClose: () => void; onSaved: () => void;
}) {
  const [title, setTitle] = useState(existing?.title ?? '');
  const [url, setUrl] = useState(existing?.url ?? '');
  const [platform, setPlatform] = useState<ResourceLink['platform']>(existing?.platform ?? 'youtube');
  const [desc, setDesc] = useState(existing?.description ?? '');
  const [loading, setLoading] = useState(false);

  async function save() {
    if (!title.trim() || !url.trim()) return toast.error('Title and URL are required');
    setLoading(true);
    try {
      const payload = { chapter_id: chapterId || null, subject_id: subjectId || null, class_id: classId || null,
                        title: title.trim(), url: url.trim(), platform, description: desc || null, is_free: true };
      if (existing) {
        await api.patch(`/resource-links/${existing.id}`, { title: title.trim(), url: url.trim(), platform, description: desc || null });
      } else {
        await api.post('/resource-links', payload);
      }
      toast.success(existing ? 'Link updated' : 'Link added');
      onSaved();
    } catch (e: unknown) {
      toast.error((e as { response?: { data?: { error?: string } } })?.response?.data?.error ?? 'Failed');
    } finally { setLoading(false); }
  }

  return (
    <Modal open onClose={onClose} title={existing ? 'Edit Link' : 'Add Resource Link'}>
      <div className="space-y-4">
        <Select label="Platform *" options={PLATFORM_OPTIONS} value={platform} onChange={(e) => setPlatform(e.target.value as ResourceLink['platform'])} />
        <Input label="Title *" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Full Chapter Playlist" />
        <Input label="URL *" type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." />
        <Input label="Description" value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Optional short note" />
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button loading={loading} onClick={save}>{existing ? 'Save' : 'Add Link'}</Button>
        </div>
      </div>
    </Modal>
  );
}

// ─── Lecture URL Modal ────────────────────────────────────────────────────────
function LectureUrlModal({ chapterId, classId, onClose, onSaved }: {
  chapterId: string; classId: string; onClose: () => void; onSaved: () => void;
}) {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [desc, setDesc] = useState('');
  const [loading, setLoading] = useState(false);

  async function save() {
    if (!title.trim() || !url.trim()) return toast.error('Title and URL are required');
    setLoading(true);
    try {
      await api.post('/lectures', { title: title.trim(), description: desc || null,
        video_url: url.trim(), class_id: classId, chapter_id: chapterId, is_free_preview: true });
      toast.success('Lecture added');
      onSaved();
    } catch (e: unknown) {
      toast.error((e as { response?: { data?: { error?: string } } })?.response?.data?.error ?? 'Failed');
    } finally { setLoading(false); }
  }

  return (
    <Modal open onClose={onClose} title="Add YouTube Lecture">
      <div className="space-y-4">
        <Input label="Lecture Title *" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Intro to Algebra – Part 1" />
        <Input label="YouTube URL *" type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://youtube.com/watch?v=..." />
        <Input label="Description" value={desc} onChange={(e) => setDesc(e.target.value)} />
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button loading={loading} onClick={save}>Add Lecture</Button>
        </div>
      </div>
    </Modal>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function AdminStudyPage() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [selectedClass, setSelectedClass] = useState<Class | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [expandedSubject, setExpandedSubject] = useState<string | null>(null);
  const [chapters, setChapters] = useState<Record<string, Chapter[]>>({});
  const [links, setLinks] = useState<Record<string, ResourceLink[]>>({});

  // Modals
  const [subjectModal, setSubjectModal] = useState<{ open: boolean; existing?: Subject | null }>({ open: false });
  const [chapterModal, setChapterModal] = useState<{ open: boolean; subjectId?: string; existing?: Chapter | null }>({ open: false });
  const [linkModal, setLinkModal] = useState<{ open: boolean; chapterId?: string; subjectId?: string; existing?: ResourceLink | null }>({ open: false });
  const [lectureModal, setLectureModal] = useState<{ open: boolean; chapterId?: string }>({ open: false });

  useEffect(() => {
    api.get('/classes?limit=100')
      .then((r) => {
        const cls: Class[] = (r.data.data ?? r.data) as Class[];
        setClasses(cls);
        if (cls.length) setSelectedClass(cls[0]);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedClass) return;
    loadSubjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedClass]);

  function loadSubjects() {
    if (!selectedClass) return;
    api.get(`/subjects?class_id=${selectedClass.id}&include_inactive=true`)
      .then((r) => setSubjects(r.data.data ?? []))
      .catch(() => {});
  }

  function loadChapters(subjectId: string) {
    api.get(`/chapters?subject_id=${subjectId}`)
      .then((r) => setChapters((prev) => ({ ...prev, [subjectId]: r.data.data ?? [] })))
      .catch(() => {});
  }

  function loadLinks(chapterId: string) {
    api.get(`/resource-links?chapter_id=${chapterId}`)
      .then((r) => setLinks((prev) => ({ ...prev, [chapterId]: r.data.data ?? [] })))
      .catch(() => {});
  }

  async function deleteSubject(id: string) {
    if (!confirm('Delete this subject and all its chapters?')) return;
    await api.delete(`/subjects/${id}`);
    toast.success('Subject deleted');
    loadSubjects();
  }

  async function deleteChapter(id: string, subjectId: string) {
    if (!confirm('Delete this chapter and all its content?')) return;
    await api.delete(`/chapters/${id}`);
    toast.success('Chapter deleted');
    loadChapters(subjectId);
  }

  async function deleteLink(id: string, chapterId: string) {
    await api.delete(`/resource-links/${id}`);
    toast.success('Link deleted');
    loadLinks(chapterId);
  }

  function toggleSubject(id: string) {
    if (expandedSubject === id) {
      setExpandedSubject(null);
    } else {
      setExpandedSubject(id);
      if (!chapters[id]) loadChapters(id);
    }
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Study Content Manager</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage subjects, chapters, PDFs, YouTube lectures, and resource links</p>
        </div>
        <a href="/study" target="_blank" rel="noreferrer" className="text-sm text-indigo-600 hover:underline">
          Preview public page ↗
        </a>
      </div>

      {/* Class selector */}
      <div className="flex flex-wrap gap-2 mb-6">
        {classes.map((cls) => (
          <button
            key={cls.id}
            onClick={() => setSelectedClass(cls)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              selectedClass?.id === cls.id
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-indigo-50 hover:text-indigo-700'
            }`}
          >
            {cls.name}
          </button>
        ))}
      </div>

      {selectedClass && (
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          {/* Header row */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <p className="font-semibold text-gray-800">{selectedClass.name} — Subjects</p>
            <Button size="sm" onClick={() => setSubjectModal({ open: true })}>
              <Plus size={14} /> Add Subject
            </Button>
          </div>

          {subjects.length === 0 ? (
            <div className="py-12 text-center text-gray-400">
              <BookOpen size={36} className="mx-auto mb-3 text-gray-300" />
              <p>No subjects yet. Click "Add Subject" to get started.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {subjects.map((subject) => {
                const isExpanded = expandedSubject === subject.id;
                const subChapters = chapters[subject.id] ?? [];
                return (
                  <div key={subject.id}>
                    {/* Subject row */}
                    <div className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 group">
                      <button onClick={() => toggleSubject(subject.id)} className="flex items-center gap-2 flex-1 text-left">
                        {isExpanded ? <ChevronDown size={16} className="text-gray-400" /> : <ChevronRight size={16} className="text-gray-400" />}
                        <BookOpen size={15} className="text-indigo-500" />
                        <span className="font-semibold text-gray-900">{subject.name}</span>
                        {subject.subject_code && <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{subject.subject_code}</span>}
                        <span className="text-xs text-gray-400 ml-1">{subject.chapter_count ?? 0} chapters</span>
                      </button>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => setSubjectModal({ open: true, existing: subject })} className="p-1.5 rounded hover:bg-gray-100">
                          <Edit2 size={13} className="text-gray-500" />
                        </button>
                        <button onClick={() => deleteSubject(subject.id)} className="p-1.5 rounded hover:bg-red-50">
                          <Trash2 size={13} className="text-red-500" />
                        </button>
                      </div>
                    </div>

                    {/* Chapters */}
                    {isExpanded && (
                      <div className="bg-gray-50 border-t border-gray-100 px-8 py-3">
                        <div className="flex items-center justify-between mb-3">
                          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Chapters</p>
                          <div className="flex gap-2">
                            <Button size="sm" variant="secondary" onClick={() => setChapterModal({ open: true, subjectId: subject.id })}>
                              <Plus size={12} /> Chapter
                            </Button>
                          </div>
                        </div>

                        {subChapters.length === 0 ? (
                          <p className="text-sm text-gray-400 italic py-2">No chapters yet.</p>
                        ) : (
                          <div className="space-y-2">
                            {subChapters.map((chapter) => {
                              const chLinks = links[chapter.id];
                              return (
                                <div key={chapter.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                                  <div className="flex items-center gap-2 px-4 py-3 group/ch">
                                    <FileText size={14} className="text-gray-400 shrink-0" />
                                    <span className="text-sm font-medium text-gray-800 flex-1">{chapter.name}</span>
                                    <div className="flex items-center gap-1 text-xs text-gray-400">
                                      <span>{chapter.material_count ?? 0} PDFs</span>
                                      <span>·</span>
                                      <span>{chapter.lecture_count ?? 0} videos</span>
                                      <span>·</span>
                                      <span>{chapter.link_count ?? 0} links</span>
                                    </div>
                                    <div className="flex items-center gap-1 ml-2 opacity-0 group-hover/ch:opacity-100 transition-opacity">
                                      <button
                                        onClick={() => {
                                          if (!chLinks) loadLinks(chapter.id);
                                          setLinkModal({ open: true, chapterId: chapter.id });
                                        }}
                                        className="flex items-center gap-1 text-xs bg-green-50 text-green-700 px-2 py-1 rounded-md hover:bg-green-100"
                                        title="Add resource link"
                                      >
                                        <Link2 size={11} /> Link
                                      </button>
                                      <button
                                        onClick={() => setLectureModal({ open: true, chapterId: chapter.id })}
                                        className="flex items-center gap-1 text-xs bg-red-50 text-red-700 px-2 py-1 rounded-md hover:bg-red-100"
                                        title="Add YouTube lecture"
                                      >
                                        <Youtube size={11} /> Lecture
                                      </button>
                                      <button onClick={() => setChapterModal({ open: true, subjectId: subject.id, existing: chapter })} className="p-1.5 rounded hover:bg-gray-100">
                                        <Edit2 size={12} className="text-gray-500" />
                                      </button>
                                      <button onClick={() => deleteChapter(chapter.id, subject.id)} className="p-1.5 rounded hover:bg-red-50">
                                        <Trash2 size={12} className="text-red-500" />
                                      </button>
                                    </div>
                                  </div>

                                  {/* Resource links for this chapter */}
                                  {chLinks && chLinks.length > 0 && (
                                    <div className="border-t border-gray-100 px-4 py-2 space-y-1.5">
                                      {chLinks.map((link) => (
                                        <div key={link.id} className="flex items-center gap-2 text-xs text-gray-600">
                                          <span className="capitalize font-medium text-gray-500 w-16 shrink-0">{link.platform}</span>
                                          <a href={link.url} target="_blank" rel="noreferrer" className="truncate hover:text-indigo-600 flex-1">{link.title}</a>
                                          <button onClick={() => deleteLink(link.id, chapter.id)} className="shrink-0 p-1 hover:bg-red-50 rounded">
                                            <X size={11} className="text-red-400" />
                                          </button>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      {subjectModal.open && selectedClass && (
        <SubjectModal
          classId={selectedClass.id}
          existing={subjectModal.existing}
          onClose={() => setSubjectModal({ open: false })}
          onSaved={() => { setSubjectModal({ open: false }); loadSubjects(); }}
        />
      )}
      {chapterModal.open && chapterModal.subjectId && (
        <ChapterModal
          subjectId={chapterModal.subjectId}
          existing={chapterModal.existing}
          onClose={() => setChapterModal({ open: false })}
          onSaved={() => { setChapterModal({ open: false }); loadChapters(chapterModal.subjectId!); loadSubjects(); }}
        />
      )}
      {linkModal.open && (
        <LinkModal
          chapterId={linkModal.chapterId}
          onClose={() => setLinkModal({ open: false })}
          onSaved={() => {
            setLinkModal({ open: false });
            if (linkModal.chapterId) loadLinks(linkModal.chapterId);
          }}
        />
      )}
      {lectureModal.open && lectureModal.chapterId && selectedClass && (
        <LectureUrlModal
          chapterId={lectureModal.chapterId}
          classId={selectedClass.id}
          onClose={() => setLectureModal({ open: false })}
          onSaved={() => {
            setLectureModal({ open: false });
            if (lectureModal.chapterId) loadLinks(lectureModal.chapterId);
          }}
        />
      )}
    </div>
  );
}

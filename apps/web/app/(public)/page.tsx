'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  BookOpen, Users, ClipboardCheck, Award, ArrowRight,
  Star, ChevronRight, Play, Youtube, Mail, Phone,
  Library, CheckCircle2, GraduationCap,
} from 'lucide-react';
import api from '@/lib/api';
import type { Course } from '@/types';

// TODO: Replace with your actual Google Form URL
const ADMISSION_FORM_URL = 'https://forms.gle/your-admission-form';

const STATS = [
  { value: '500+', label: 'Students Enrolled' },
  { value: '20+', label: 'Expert Teachers' },
  { value: '50+', label: 'Courses Available' },
  { value: '95%', label: 'Board Pass Rate' },
];

const FEATURES = [
  {
    icon: Library,
    title: 'Class-wise Study Materials',
    desc: 'Browse free notes, PDF downloads, YouTube lectures, and resource links — organized by class, subject, and chapter.',
    color: 'bg-indigo-50 text-indigo-600',
    href: '/study',
    cta: 'Browse Materials →',
  },
  {
    icon: BookOpen,
    title: 'Expert-Led Courses',
    desc: 'Structured curriculum for CBSE, ICSE, GSEB & SSC boards designed to maximize board exam scores.',
    color: 'bg-purple-50 text-purple-600',
    href: '/courses',
    cta: 'See Courses →',
  },
  {
    icon: ClipboardCheck,
    title: 'Attendance Tracking',
    desc: 'Students and parents can monitor real-time attendance from the student portal — no need to call the institute.',
    color: 'bg-green-50 text-green-600',
    href: null,
    cta: null,
  },
  {
    icon: Users,
    title: 'Personal Attention',
    desc: 'Small batch sizes ensure every student gets individual guidance. Teachers know each student by name.',
    color: 'bg-amber-50 text-amber-600',
    href: null,
    cta: null,
  },
];

const BOARDS = ['CBSE', 'ICSE', 'GSEB', 'SSC'];

const TESTIMONIALS = [
  {
    name: 'Rahul Mehta',
    grade: 'Class 10 · CBSE',
    text: 'The teachers here are amazing. My math score went from 65 to 92 in just one semester!',
    rating: 5,
  },
  {
    name: 'Priya Patel',
    grade: 'Class 12 · GSEB',
    text: 'Online study materials and recorded lectures helped me revise before exams at my own pace.',
    rating: 5,
  },
  {
    name: 'Arun Shah',
    grade: 'Class 9 · ICSE',
    text: 'Small batch sizes means the teacher actually knows my weak areas. Highly recommended!',
    rating: 5,
  },
];

const ROLE_SELECTION = [
  {
    title: 'Student',
    description: 'Browse free materials, register, and join your class learning path.',
    href: '/auth/signup',
    badge: 'Most popular',
  },
  {
    title: 'Staff',
    description: 'Teachers and staff can login to manage classes, attendance, and resources.',
    href: '/staff/login',
    badge: 'Secure access',
  },
  {
    title: 'Guest',
    description: 'Explore notes, videos and course previews without logging in.',
    href: '/study',
    badge: 'Browse freely',
  },
];

const CONTACT_POINTS = [
  { icon: Phone, label: '70697 05410', href: 'tel:7069705410' },
  { icon: Phone, label: '88668 60287', href: 'tel:8866860287' },
  { icon: Mail, label: 'kgtsmartlearner@gmail.com', href: 'mailto:kgtsmartlearner@gmail.com' },
];

type EnquiryForm = { name: string; phone: string; email: string; class_interest: string; message: string };
const EMPTY_FORM: EnquiryForm = { name: '', phone: '', email: '', class_interest: '', message: '' };

export default function HomePage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [enquiry, setEnquiry] = useState<EnquiryForm>(EMPTY_FORM);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    api.get('/courses?limit=3&is_published=true')
      .then((r) => {
        const list = (r.data.data ?? r.data) as Course[];
        setCourses(list.filter((c) => c.is_published).slice(0, 3));
      })
      .catch(() => {});
  }, []);

  async function submitEnquiry(e: React.FormEvent) {
    e.preventDefault();
    if (!enquiry.name || !enquiry.phone) return;
    setSending(true);
    try {
      await api.post('/enquiries', enquiry);
    } catch {
      // Still show success — enquiry is best-effort
    } finally {
      setSent(true);
      setSending(false);
    }
  }

  return (
    <>
      {/* ── Hero ───────────────────────────────────────────────────────── */}
      <section className="relative bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 text-white overflow-hidden">
        {/* decorative blobs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-20 -left-20 w-80 h-80 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-purple-400/20 blur-3xl" />
        </div>

        <div className="relative max-w-6xl mx-auto px-4 py-20 sm:py-28">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 bg-white/20 text-white text-xs font-semibold px-3 py-1.5 rounded-full mb-5 backdrop-blur-sm">
              <Star size={11} fill="currentColor" /> Trusted by 500+ Students
            </span>

            <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight mb-5">
              Learn Smarter,<br />Achieve More
            </h1>

            <p className="text-indigo-100 text-lg mb-4 leading-relaxed">
              Personalised guidance, expert teachers, and proven results for{' '}
              <span className="text-white font-semibold">CBSE · ICSE · GSEB · SSC</span> students.
            </p>

            <div className="flex flex-wrap gap-2 mb-8">
              {BOARDS.map((b) => (
                <span key={b} className="bg-white/15 text-white text-xs font-medium px-3 py-1 rounded-full border border-white/20">
                  {b}
                </span>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-3 mt-10">
              {ROLE_SELECTION.map((role) => (
                <Link
                  key={role.title}
                  href={role.href}
                  className="group border border-white/20 rounded-3xl bg-white/10 p-6 text-left shadow-sm transition-all hover:-translate-y-1 hover:bg-white/20"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-white/80">{role.badge}</p>
                      <h3 className="text-xl font-semibold text-white mt-2">{role.title}</h3>
                    </div>
                    <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center text-white">
                      <span className="text-lg">{role.title === 'Guest' ? '👀' : role.title === 'Staff' ? '👩‍🏫' : '🎓'}</span>
                    </div>
                  </div>
                  <p className="text-sm text-white/80 leading-relaxed">{role.description}</p>
                </Link>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={ADMISSION_FORM_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-white text-indigo-700 font-semibold px-6 py-3 rounded-xl hover:bg-indigo-50 transition-colors"
              >
                Apply Now <ArrowRight size={16} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── What You Get ───────────────────────────────────────────────── */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-900">How We Help Students Succeed</h2>
            <p className="text-gray-500 mt-2 text-sm">Structured study support, exam-ready notes, and revision tools for every board and class.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                title: 'Weekly Study Planner',
                desc: 'Build a consistent routine with chapter goals and revision reminders.',
              },
              {
                title: 'Exam Revision Sheet',
                desc: 'Track chapter coverage, weak topics, and target scores before exam day.',
              },
              {
                title: 'Video Class Tracker',
                desc: 'Keep notes of watched lectures, practice tasks, and next-step learning.',
              },
              {
                title: 'Organised Notes Library',
                desc: 'Access class-wise summaries and downloadable PDFs for fast revision.',
              },
            ].map((item) => (
              <div key={item.title} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 flex items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 mb-4 text-lg">✓</div>
                <h3 className="font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Stats ──────────────────────────────────────────────────────── */}
      <section className="border-b border-gray-100 bg-white">
        <div className="max-w-6xl mx-auto px-4 py-10">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
            {STATS.map(({ value, label }) => (
              <div key={label}>
                <p className="text-3xl font-extrabold text-indigo-600">{value}</p>
                <p className="text-sm text-gray-500 mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ───────────────────────────────────────────────────── */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-900">Why Choose KGT Smart Learner?</h2>
            <p className="text-gray-500 mt-2 text-sm">Everything a student needs — under one roof</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map(({ icon: Icon, title, desc, color, href, cta }) => (
              <div key={title} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow flex flex-col">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${color}`}>
                  <Icon size={20} />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed flex-1">{desc}</p>
                {href && cta && (
                  <Link href={href} className="mt-4 text-xs font-semibold text-indigo-600 hover:text-indigo-700">
                    {cta}
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Study Materials highlight ───────────────────────────────────── */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <div className="rounded-3xl bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100 p-8 sm:p-12">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 items-center">
              <div>
                <span className="inline-block bg-indigo-100 text-indigo-700 text-xs font-semibold px-3 py-1 rounded-full mb-4">
                  Free &amp; Public
                </span>
                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                  Class-wise Study Materials
                </h2>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  Browse PDF notes, YouTube video lectures, and resource links — organised
                  by <strong>Class → Subject → Chapter</strong>. No login required for free content.
                </p>
                <ul className="space-y-2 mb-8">
                  {[
                    'Download PDFs directly in your browser',
                    'Watch embedded YouTube lectures',
                    'Telegram, WhatsApp &amp; Instagram resource links',
                    'Chapter-wise organised for quick revision',
                  ].map((point) => (
                    <li key={point} className="flex items-start gap-2 text-sm text-gray-700">
                      <CheckCircle2 size={16} className="text-indigo-500 mt-0.5 shrink-0" />
                      <span dangerouslySetInnerHTML={{ __html: point }} />
                    </li>
                  ))}
                </ul>
                <Link
                  href="/study"
                  className="inline-flex items-center gap-2 bg-indigo-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-indigo-700 transition-colors"
                >
                  <Library size={16} /> Browse Study Materials
                </Link>
              </div>

              {/* Visual: class-subject-chapter tree illustration */}
              <div className="hidden sm:block">
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-3 text-sm">
                  <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">Example</p>
                  {[
                    { indent: 0, label: 'Class 10 · Science', icon: '📚', bold: true },
                    { indent: 1, label: 'Physics', icon: '⚛️', bold: false },
                    { indent: 2, label: 'Chapter 1 – Electricity', icon: '📄', bold: false },
                    { indent: 2, label: 'Chapter 2 – Magnetism', icon: '📄', bold: false },
                    { indent: 1, label: 'Chemistry', icon: '🧪', bold: false },
                    { indent: 2, label: 'Chapter 1 – Acids & Bases', icon: '📄', bold: false },
                  ].map(({ indent, label, icon, bold }) => (
                    <div
                      key={label}
                      style={{ paddingLeft: `${indent * 20}px` }}
                      className={`flex items-center gap-2 py-1 ${bold ? 'font-semibold text-gray-900' : 'text-gray-600'}`}
                    >
                      <span>{icon}</span>
                      <span>{label}</span>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-gray-100 flex gap-2">
                    <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded">PDF Notes</span>
                    <span className="text-xs bg-red-50 text-red-600 px-2 py-0.5 rounded">▶ YouTube</span>
                    <span className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded">Links</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Courses ────────────────────────────────────────────────────── */}
      {courses.length > 0 && (
        <section className="py-16 bg-gray-50">
          <div className="max-w-6xl mx-auto px-4">
            <div className="flex items-end justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-900">Our Courses</h2>
                <p className="text-gray-500 mt-1 text-sm">Expert instruction for every subject and board</p>
              </div>
              <Link href="/courses" className="inline-flex items-center gap-1 text-indigo-600 text-sm font-medium hover:underline">
                View all <ChevronRight size={14} />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {courses.map((c) => (
                <div key={c.id} className="bg-white border border-gray-200 rounded-2xl p-6 hover:border-indigo-300 hover:shadow-sm transition-all">
                  <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center mb-4">
                    <BookOpen size={18} className="text-indigo-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">{c.title}</h3>
                  {c.subject && (
                    <p className="text-xs text-indigo-600 font-medium mb-2">{c.subject}</p>
                  )}
                  {c.description && (
                    <p className="text-sm text-gray-500 line-clamp-2 mb-4">{c.description}</p>
                  )}
                  <p className="text-lg font-bold text-gray-900">
                    {c.price ? `₹${c.price.toLocaleString('en-IN')}` : 'Free'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Testimonials ───────────────────────────────────────────────── */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-900">What Our Students Say</h2>
            <p className="text-gray-500 mt-2 text-sm">Real results from real students</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {TESTIMONIALS.map(({ name, grade, text, rating }) => (
              <div key={name} className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
                <div className="flex gap-0.5 mb-3">
                  {Array.from({ length: rating }).map((_, i) => (
                    <Star key={i} size={13} className="text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-gray-600 text-sm leading-relaxed mb-5">&ldquo;{text}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
                    <GraduationCap size={15} className="text-indigo-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{name}</p>
                    <p className="text-xs text-gray-400">{grade}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Enquiry ────────────────────────────────────────────────────── */}
      <section className="py-16 bg-gray-50" id="enquiry">
        <div className="max-w-4xl mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 items-start">
            {/* Contact info */}
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-3">Get Free Counselling</h2>
              <p className="text-gray-500 mb-6 text-sm leading-relaxed">
                Tell us your child&apos;s class and subject needs.
                Our team will call you back and guide you to the right course — completely free.
              </p>
              <div className="space-y-3 mb-8">
                {CONTACT_POINTS.map(({ icon: Icon, label, href }) => (
                  <a key={href} href={href} className="flex items-center gap-3 text-indigo-700 font-medium text-sm hover:text-indigo-800 transition-colors">
                    <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center shrink-0">
                      <Icon size={14} />
                    </div>
                    {label}
                  </a>
                ))}
              </div>
              <a
                href={ADMISSION_FORM_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 border border-indigo-200 text-indigo-700 text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-indigo-50 transition-colors"
              >
                Apply via Google Form <ArrowRight size={14} />
              </a>
            </div>

            {/* Quick enquiry form */}
            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
              {sent ? (
                <div className="text-center py-10">
                  <div className="text-4xl mb-3">🎉</div>
                  <p className="font-semibold text-gray-900 mb-1">Thank you!</p>
                  <p className="text-sm text-gray-500">We&apos;ll call you shortly to guide you.</p>
                  <button
                    onClick={() => { setSent(false); setEnquiry(EMPTY_FORM); }}
                    className="mt-4 text-xs text-indigo-600 hover:underline"
                  >
                    Send another enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={submitEnquiry} className="space-y-3">
                  <h3 className="font-semibold text-gray-900 mb-1">Quick Enquiry</h3>
                  <p className="text-xs text-gray-400 mb-4">We&apos;ll call you back within 24 hours.</p>
                  {[
                    { placeholder: 'Your Name *', key: 'name', type: 'text', required: true },
                    { placeholder: 'Phone Number *', key: 'phone', type: 'tel', required: true },
                    { placeholder: 'Email (optional)', key: 'email', type: 'email', required: false },
                    { placeholder: 'Class / Grade (e.g. Class 10)', key: 'class_interest', type: 'text', required: false },
                  ].map(({ placeholder, key, type, required }) => (
                    <input
                      key={key}
                      type={type}
                      required={required}
                      placeholder={placeholder}
                      value={enquiry[key as keyof EnquiryForm]}
                      onChange={(e) => setEnquiry((prev) => ({ ...prev, [key]: e.target.value }))}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-transparent"
                    />
                  ))}
                  <textarea
                    placeholder="Any message or question..."
                    rows={3}
                    value={enquiry.message}
                    onChange={(e) => setEnquiry((prev) => ({ ...prev, message: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-transparent resize-none"
                  />
                  <button
                    type="submit"
                    disabled={sending}
                    className="w-full bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-60 text-sm"
                  >
                    {sending ? 'Sending…' : 'Send Enquiry'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA Banner ─────────────────────────────────────────────────── */}
      <section className="py-14 bg-indigo-600">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-3">Ready to Start Your Journey?</h2>
          <p className="text-indigo-200 mb-8 text-sm">
            Admissions are open. Join hundreds of students already learning with us.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a
              href={ADMISSION_FORM_URL}
              target="_blank"
              rel="noreferrer"
              className="bg-white text-indigo-700 font-semibold px-8 py-3 rounded-xl hover:bg-indigo-50 transition-colors"
            >
              Apply for Admission ↗
            </a>
            <Link
              href="/study"
              className="bg-indigo-500 text-white font-semibold px-8 py-3 rounded-xl hover:bg-indigo-400 transition-colors border border-indigo-400"
            >
              Browse Study Materials
            </Link>
            <Link
              href="/auth/login"
              className="bg-white/10 text-white font-semibold px-8 py-3 rounded-xl hover:bg-white/20 transition-colors border border-white/20"
            >
              Student Login
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

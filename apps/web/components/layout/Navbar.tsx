'use client';
import Link from 'next/link';
import { GraduationCap, Youtube } from 'lucide-react';

// TODO: Replace with your actual Google Form URL
const ADMISSION_FORM_URL = 'https://forms.gle/your-admission-form';

export function Navbar() {
  return (
    <nav className="bg-white/80 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-indigo-600 text-lg">
          <GraduationCap size={26} />
          KGT Smart Learner
        </Link>

        <div className="hidden sm:flex items-center gap-5 text-sm font-medium text-gray-600">
          <Link href="/courses" className="hover:text-indigo-600 transition-colors">Courses</Link>
          <Link href="/study" className="hover:text-indigo-600 transition-colors">Study Materials</Link>
          <a
            href={ADMISSION_FORM_URL}
            target="_blank"
            rel="noreferrer"
            className="hover:text-indigo-600 transition-colors"
          >
            Admissions ↗
          </a>
          <a
            href="https://youtube.com/@KGTSmartLearner"
            target="_blank"
            rel="noreferrer"
            className="text-red-600 hover:text-red-700 transition-colors"
            title="YouTube Channel"
          >
            <Youtube size={20} />
          </a>
          <Link
            href="/auth/signup"
            className="text-gray-500 hover:text-indigo-600 transition-colors text-xs border border-gray-200 px-3 py-1.5 rounded-lg hover:border-indigo-300"
          >
            Register
          </Link>
          <Link
            href="/staff/login"
            className="text-gray-500 hover:text-indigo-600 transition-colors text-xs border border-gray-200 px-3 py-1.5 rounded-lg hover:border-indigo-300"
          >
            Staff
          </Link>
        </div>

        <Link
          href="/auth/login"
          className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
        >
          Login
        </Link>
      </div>
    </nav>
  );
}

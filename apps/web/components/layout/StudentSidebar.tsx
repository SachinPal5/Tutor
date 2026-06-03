'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, BookOpen, Video, FileText, ClipboardList, DollarSign, User, LogOut } from 'lucide-react';
import { clsx } from 'clsx';
import { clearAuthCookie } from '@/lib/api';

const navItems = [
  { href: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/student/classes', label: 'My Classes', icon: BookOpen },
  { href: '/student/courses', label: 'Courses', icon: ClipboardList },
  { href: '/student/lectures', label: 'Lectures', icon: Video },
  { href: '/student/materials', label: 'Materials', icon: FileText },
  { href: '/student/attendance', label: 'Attendance', icon: ClipboardList },
  { href: '/student/fees', label: 'Fees', icon: DollarSign },
  { href: '/student/profile', label: 'Profile', icon: User },
];

export function StudentSidebar() {
  const pathname = usePathname();

  function logout() {
    clearAuthCookie();
    window.location.href = '/auth/login';
  }

  return (
    <aside className="flex flex-col w-64 min-h-screen bg-gray-900 text-white">
      <div className="px-6 py-5 border-b border-gray-800">
        <h1 className="text-lg font-bold">Student Portal</h1>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={clsx(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
              pathname.startsWith(href)
                ? 'bg-indigo-600 text-white'
                : 'text-gray-300 hover:bg-gray-800 hover:text-white'
            )}
          >
            <Icon size={18} />
            {label}
          </Link>
        ))}
      </nav>
      <div className="px-3 py-4 border-t border-gray-800">
        <button
          onClick={logout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}

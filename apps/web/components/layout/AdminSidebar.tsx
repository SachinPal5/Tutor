'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Users, GraduationCap, BookOpen, ClipboardList,
  DollarSign, CreditCard, UserPlus, BarChart2, LogOut,
  CalendarCheck, IndianRupee, MessageSquare, Library,
} from 'lucide-react';
import { clsx } from 'clsx';
import { clearAuthCookie } from '@/lib/api';

const navItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/students', label: 'Students', icon: GraduationCap },
  { href: '/admin/teachers', label: 'Teachers', icon: Users },
  { href: '/admin/teacher-attendance', label: 'Teacher Attendance', icon: CalendarCheck },
  { href: '/admin/teacher-salaries', label: 'Teacher Salaries', icon: IndianRupee },
  { href: '/admin/classes', label: 'Classes', icon: BookOpen },
  { href: '/admin/study', label: 'Study Content', icon: Library },
  { href: '/admin/courses', label: 'Courses', icon: ClipboardList },
  { href: '/admin/attendance', label: 'Student Attendance', icon: ClipboardList },
  { href: '/admin/fees', label: 'Fees', icon: DollarSign },
  { href: '/admin/payments', label: 'Payments', icon: CreditCard },
  { href: '/admin/admissions', label: 'Admissions', icon: UserPlus },
  { href: '/admin/enquiries', label: 'Enquiries', icon: MessageSquare },
  { href: '/admin/analytics', label: 'Analytics', icon: BarChart2 },
];

export function AdminSidebar() {
  const pathname = usePathname();

  function logout() {
    clearAuthCookie();
    window.location.href = '/staff/login';
  }

  return (
    <aside className="flex flex-col w-64 min-h-screen bg-gray-900 text-white">
      <div className="px-6 py-5 border-b border-gray-800">
        <h1 className="text-base font-bold text-white">KGT Smart Learner</h1>
        <p className="text-xs text-gray-500 mt-0.5">Admin Panel</p>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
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

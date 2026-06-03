import Link from 'next/link';
import { GraduationCap, Youtube, Mail, Phone } from 'lucide-react';

// TODO: Replace with your actual Google Form URL
const ADMISSION_FORM_URL = 'https://forms.gle/your-admission-form';

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 py-10">
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 font-bold text-white text-lg mb-3">
              <GraduationCap size={22} />
              KGT Smart Learner
            </div>
            <p className="text-sm leading-relaxed mb-4">
              Quality coaching for CBSE, ICSE, GSEB &amp; SSC students.
              We nurture talent and build confidence.
            </p>
            <a
              href="https://youtube.com/@KGTSmartLearner"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-red-400 hover:text-red-300 transition-colors text-sm font-medium"
            >
              <Youtube size={16} /> YouTube Channel
            </a>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-semibold text-white mb-3">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/courses" className="hover:text-indigo-400 transition-colors">Our Courses</Link></li>
              <li><Link href="/study" className="hover:text-indigo-400 transition-colors">Study Materials</Link></li>
              <li>
                <a href={ADMISSION_FORM_URL} target="_blank" rel="noreferrer" className="hover:text-indigo-400 transition-colors">
                  Admissions ↗
                </a>
              </li>
              <li><Link href="/auth/login" className="hover:text-indigo-400 transition-colors">Student Login</Link></li>
              <li><Link href="/staff/login" className="hover:text-indigo-400 transition-colors">Staff Portal</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-white mb-3">Contact Us</h4>
            <div className="space-y-2 text-sm">
              <a href="tel:7069705410" className="flex items-center gap-2 hover:text-indigo-400 transition-colors">
                <Phone size={13} /> 70697 05410
              </a>
              <a href="tel:8866860287" className="flex items-center gap-2 hover:text-indigo-400 transition-colors">
                <Phone size={13} /> 88668 60287
              </a>
              <a href="mailto:kgtsmartlearner@gmail.com" className="flex items-center gap-2 hover:text-indigo-400 transition-colors">
                <Mail size={13} /> kgtsmartlearner@gmail.com
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-6 text-center text-sm">
          © {new Date().getFullYear()} KGT Smart Learner. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

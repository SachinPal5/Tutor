import Link from 'next/link';
import { Info, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function SignupForm() {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4 max-w-sm">
      <div className="flex items-start gap-3 bg-blue-50 border border-blue-100 rounded-lg p-4">
        <Info size={18} className="text-blue-600 mt-0.5 shrink-0" />
        <p className="text-sm text-blue-800">
          Student accounts are created by the admin after your admission is approved. Submit an admission enquiry and we will set up your account.
        </p>
      </div>
      <Link href="/admissions">
        <Button className="w-full flex items-center justify-center gap-2">
          Apply for Admission <ExternalLink size={15} />
        </Button>
      </Link>
      <p className="text-center text-sm text-gray-500">
        Already have an account?{' '}
        <Link href="/auth/login" className="text-indigo-600 hover:underline font-medium">Sign in</Link>
      </p>
    </div>
  );
}

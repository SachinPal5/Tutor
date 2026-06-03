export default function AdmissionsPage() {
  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <div className="text-5xl mb-6">📋</div>
      <h1 className="text-2xl font-bold text-gray-900 mb-3">Apply for Admission</h1>
      <p className="text-gray-500 mb-4">
        Student accounts are not issued through a public registration page.
        After admission approval, the admin will create your account and share login details.
      </p>
      <p className="text-gray-500 mb-8">
        If you are interested in joining, please contact the institute or ask the admin team to register your admission request.
      </p>
      <a
        href="/auth/signup"
        className="inline-block bg-indigo-600 text-white font-semibold px-8 py-3 rounded-xl hover:bg-indigo-700 transition-colors"
      >
        Learn how to apply
      </a>
    </div>
  );
}

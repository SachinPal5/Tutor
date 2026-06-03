export default function AuthErrorPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-red-600 mb-2">Authentication Error</h1>
        <p className="text-gray-600">Something went wrong. Please try logging in again.</p>
      </div>
    </div>
  );
}

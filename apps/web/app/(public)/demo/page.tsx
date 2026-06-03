import Link from 'next/link';

export default function StudyDemoPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="mb-10">
        <p className="text-sm font-semibold uppercase tracking-[0.32em] text-indigo-600">Demo pages</p>
        <h1 className="text-4xl font-bold text-gray-900 mt-4">Lightweight study page demos</h1>
        <p className="mt-4 text-gray-600 max-w-3xl leading-relaxed">
          These demo pages show how board-wise, class-wise, and medium-specific study content can be built with a simple, server-rendered page. They use no extra client state and keep browser memory usage low.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {[
          {
            title: 'CBSE English',
            description: 'Class 9–12 English medium sample lessons and study notes.',
            href: '/demo/cbse',
          },
          {
            title: 'Hindi Medium',
            description: 'Hindi medium study resources for board-aligned chapters.',
            href: '/demo/hindi',
          },
          {
            title: 'GSEB Gujarati',
            description: 'Gujarati medium demo content for GSEB board students.',
            href: '/demo/gseb',
          },
        ].map((item) => (
          <Link
            key={item.title}
            href={item.href}
            className="block rounded-3xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <p className="text-sm font-semibold text-indigo-600 mb-2">{item.title}</p>
            <h2 className="text-xl font-bold text-gray-900 mb-3">{item.title}</h2>
            <p className="text-sm text-gray-600 leading-relaxed">{item.description}</p>
            <span className="mt-5 inline-flex text-sm font-semibold text-indigo-600">View demo →</span>
          </Link>
        ))}
      </div>

      <section className="mt-12 rounded-3xl border border-indigo-100 bg-indigo-50 p-8">
        <h2 className="text-2xl font-semibold text-gray-900">Why these demo pages are memory-friendly</h2>
        <ul className="mt-5 space-y-3 text-gray-600 list-disc list-inside">
          <li>Rendered on the server with no client-side hooks or data fetching.</li>
          <li>Static content and simple markup reduce runtime memory use.</li>
          <li>Easy to copy for other board/class/medium pages such as CBSE, GSEB, or Hindi medium.</li>
        </ul>
      </section>
    </div>
  );
}

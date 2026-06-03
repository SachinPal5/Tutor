import Link from 'next/link';

export default function CBSEDemoPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="mb-10 flex flex-col gap-4">
        <Link href="/demo" className="text-sm font-medium text-indigo-600 hover:underline">
          ← Back to demo pages
        </Link>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.32em] text-indigo-600">CBSE English</p>
          <h1 className="text-4xl font-bold text-gray-900 mt-4">Board-wise study demo for CBSE</h1>
          <p className="mt-4 text-gray-600 max-w-3xl leading-relaxed">
            Sample content for CBSE English medium students, organised by class and chapter for fast reading.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {[
          {
            title: 'Class 10 · Physics',
            details: ['Chapter 1: Electricity', 'Chapter 2: Magnetism', 'PDF notes and solved examples'],
          },
          {
            title: 'Class 12 · Chemistry',
            details: ['Organic chemistry revision', 'Inorganic reaction summary', 'Practice question sets'],
          },
          {
            title: 'Class 9 · Mathematics',
            details: ['Algebra and geometry notes', 'Exercise solutions', 'Formula checklist'],
          },
          {
            title: 'Class 11 · Biology',
            details: ['Human physiology overview', 'Diagram revision cards', 'Chapter quick tests'],
          },
        ].map((card) => (
          <div key={card.title} className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-gray-900 mb-3">{card.title}</h2>
            <ul className="space-y-2 text-gray-600 list-disc list-inside">
              {card.details.map((detail) => (
                <li key={detail}>{detail}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <section className="mt-12 rounded-3xl border border-gray-200 bg-gray-50 p-6">
        <h2 className="text-xl font-semibold text-gray-900">How to use this demo</h2>
        <p className="mt-3 text-gray-600 leading-relaxed">
          This page is a simple static example to show how study content can be grouped by board, medium, and class. Use it as a template for real pages where the actual lesson data is loaded from your study backend.
        </p>
      </section>
    </div>
  );
}

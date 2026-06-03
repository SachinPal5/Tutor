import Link from 'next/link';

export default function GSEBDemoPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="mb-10 flex flex-col gap-4">
        <Link href="/demo" className="text-sm font-medium text-indigo-600 hover:underline">
          ← Back to demo pages
        </Link>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.32em] text-indigo-600">GSEB Gujarati</p>
          <h1 className="text-4xl font-bold text-gray-900 mt-4">GSEB Gujarati study demo</h1>
          <p className="mt-4 text-gray-600 max-w-3xl leading-relaxed">
            Simple Gujarati medium demo content for GSEB students, with class-wise chapters and study notes.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {[
          {
            title: 'ઈમાજરી 10 · ગણિત',
            details: ['ભાગ 1: રેખીય સમીકરણ', 'ભાગ 2: પરિમાણ અને ક્ષેત્રફળ', 'ટિપ્સ અને ટ્રિકલ્સ'],
          },
          {
            title: 'ઈમાજરી 12 · ભૌતિકશાસ્ત્ર',
            details: ['વેકટર વિશ્લેષણ', 'વાહક ખેત', 'ઉદાહરણ પ્રશ્નો'],
          },
          {
            title: 'ઈમાજરી 9 · રાસાયણશાસ્ત্র',
            details: ['પદાર્થનું માળખું', 'તાપમાણ અને દબાણ', 'મેટ્રિક્સ નોટ્સ'],
          },
          {
            title: 'ઈમાજરી 11 · જીવન વિજ્ઞાન',
            details: ['પુષ્પ અને ફળ', 'જૈવિક પ્રક્રીયાઓ', 'પ્રેક્ટિસ સેટ्स'],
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
        <h2 className="text-xl font-semibold text-gray-900">Why this demo is useful</h2>
        <p className="mt-3 text-gray-600 leading-relaxed">
          The page is intentionally simple so it can be a base for your GSEB Gujarati study material pages. Replace sample cards with real content when you are ready.
        </p>
      </section>
    </div>
  );
}

import Link from 'next/link';

export default function HindiDemoPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="mb-10 flex flex-col gap-4">
        <Link href="/demo" className="text-sm font-medium text-indigo-600 hover:underline">
          ← Back to demo pages
        </Link>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.32em] text-indigo-600">Hindi Medium</p>
          <h1 className="text-4xl font-bold text-gray-900 mt-4">Hindi medium study demo</h1>
          <p className="mt-4 text-gray-600 max-w-3xl leading-relaxed">
            Demo content for Hindi medium students, organised by class and chapter with easy-to-read notes.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {[
          {
            title: 'कक्षा 8 · गणित',
            details: ['अध्याय 1: बहुपद', 'अध्याय 2: रैखिक समीकरण', 'प्रश्नोत्तरी नोट्स'],
          },
          {
            title: 'कक्षा 9 · विज्ञान',
            details: ['प्राणि तंत्र', 'ऊर्जा के स्रोत', 'पीडीएफ नोट्स'],
          },
          {
            title: 'कक्षा 10 · सामाजिक विज्ञान',
            details: ['इतिहास की महत्वपूर्ण तिथियाँ', 'भूगोल के नक्शे', 'प्रैक्टिस प्रश्न'],
          },
          {
            title: 'कक्षा 11 · हिंदी साहित्य',
            details: ['कविता विश्लेषण', 'निबंध प्रारूप', 'परीक्षा टिप्स'],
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
        <h2 className="text-xl font-semibold text-gray-900">Demo content details</h2>
        <p className="mt-3 text-gray-600 leading-relaxed">
          This static page keeps the interface light and easy to render. It can be extended into a full Hindi medium study section for your website.
        </p>
      </section>
    </div>
  );
}

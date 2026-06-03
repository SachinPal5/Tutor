import Link from 'next/link';

const CHAPTERS = [
  {
    title: 'Physics • Light, Electricity & Energy',
    details: [
      'Speed of light & reflection/refraction',
      'Ohm’s law, series/parallel circuits, power',
      'Magnetic effects of current and electromagnetic induction',
      'Sources of energy: renewable and non-renewable',
    ],
  },
  {
    title: 'Chemistry • Reactions, Acids-Bases, Metals',
    details: [
      'Chemical equations and types of reactions',
      'Acids, bases, salts, pH, indicators',
      'Metals, non-metals, reactivity series and corrosion',
      'Carbon compounds and environmental chemistry',
    ],
  },
  {
    title: 'Biology • Life Processes & Environment',
    details: [
      'Nutrition, respiration, transportation and excretion',
      'Control and coordination in plants and animals',
      'Heredity, evolution and adaptation',
      'Ecosystem, natural resources and sustainable living',
    ],
  },
];

const FORMULAS = [
  { label: 'Speed of light', value: 'c = 3 × 10^8 m/s' },
  { label: 'Ohm’s law', value: 'V = I × R' },
  { label: 'Electric power', value: 'P = V × I = I^2 × R = V^2 / R' },
  { label: 'Resistance in series', value: 'R_total = R1 + R2 + ...' },
  { label: 'Resistance in parallel', value: '1 / R_total = 1 / R1 + 1 / R2 + ...' },
  { label: 'Magnification (mirror/lens)', value: 'm = h_i / h_o = v / u' },
];

const REVISION_TIPS = [
  'Read each chapter head once, then underline key terms and formulas.',
  'Write short notes for definitions, diagrams and important reactions.',
  'Solve 2–3 sample questions for every sub-topic after revision.',
  'Practice previous-year board questions under timed conditions.',
];

const REFERENCES = [
  { title: 'NCERT Science Textbook', href: 'https://ncert.nic.in' },
  { title: 'CBSE Sample Papers', href: 'https://cbseacademic.nic.in' },
  { title: 'Khan Academy Science', href: 'https://www.khanacademy.org' },
  { title: 'Physics Wallah (PW)', href: 'https://www.pw.live' },
];

export default function ScienceStudyPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-12 space-y-12">
      <div className="rounded-[2rem] bg-gradient-to-r from-indigo-700 via-sky-700 to-cyan-500 p-10 text-white shadow-2xl">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-200">Science Study Guide</p>
          <h1 className="mt-4 text-4xl font-bold">Complete Science Revision Material</h1>
          <p className="mt-4 text-base text-cyan-100 leading-8">
            A complete science revision page covering physics, chemistry and biology essentials. Use this as a classroom reference,
            exam summary and quick formula sheet for board preparation.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/study" className="inline-flex items-center rounded-full bg-white/10 px-5 py-3 text-sm font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/20">
              Back to Study Materials
            </Link>
            <a href="https://ncert.nic.in" target="_blank" rel="noreferrer" className="inline-flex items-center rounded-full bg-white px-5 py-3 text-sm font-semibold text-indigo-700 transition hover:bg-slate-100">
              Open NCERT Textbook
            </a>
          </div>
        </div>
      </div>

      <section className="grid gap-6 lg:grid-cols-3">
        {CHAPTERS.map((chapter) => (
          <div key={chapter.title} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">{chapter.title}</h2>
            <ul className="space-y-3 text-sm leading-6 text-slate-600">
              {chapter.details.map((point) => (
                <li key={point} className="flex gap-3">
                  <span className="mt-1 h-2.5 w-2.5 rounded-full bg-indigo-600" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900 mb-4">Science Revision Notes</h2>
          <div className="space-y-5 text-slate-700 leading-7">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600 mb-2">Physics</h3>
              <p>
                Focus on ray diagrams, formulas for motion of light, and the relationship between voltage,
                current, resistance and power. Remember the difference between conductors, insulators and 
                semiconductors.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600 mb-2">Chemistry</h3>
              <p>
                Memorise common reaction types, the pH scale, and neutralisation. Practice balancing chemical
                equations and note the reactivity series for metals, along with corrosion prevention.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600 mb-2">Biology</h3>
              <p>
                Learn the steps of nutrition, respiration and transport. Use diagrams for plant and animal
                systems, and revise heredity terms like genes, traits, dominant/recessive and natural selection.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900 mb-4">Most Important Formulas</h2>
          <div className="grid gap-3">
            {FORMULAS.map((item) => (
              <div key={item.label} className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <p className="text-sm font-semibold text-slate-900">{item.label}</p>
                <p className="mt-1 text-base font-medium text-indigo-600">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900 mb-4">How to Use This Material</h2>
        <ol className="space-y-4 text-slate-700 list-decimal list-inside leading-7">
          {REVISION_TIPS.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
          <li>Draw every diagram on your own once, and label it clearly with arrows.</li>
          <li>Write short answer notes for every chapter question in your own words.</li>
          <li>Use one page for one topic — it helps memory when you revise quickly before exam day.</li>
        </ol>
      </section>

      <section className="rounded-3xl border border-indigo-100 bg-indigo-50 p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-indigo-700">Same study material source</p>
            <p className="mt-2 text-sm text-slate-700 max-w-2xl">
              The notes and worksheets shown in our public library are stored once in the shared materials backend. Use the main study library to access all science files in one place.
            </p>
          </div>
          <Link
            href="/study"
            className="inline-flex items-center rounded-full bg-indigo-700 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-800 transition-colors"
          >
            Open the shared library
          </Link>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900 mb-4">Key Practice Questions</h2>
          <div className="space-y-4 text-slate-700 leading-7">
            <p className="font-medium text-slate-900">Physics</p>
            <ul className="list-disc list-inside space-y-2">
              <li>Explain refraction and the use of a convex lens in the human eye.</li>
              <li>Describe the effect of increasing resistance on current in a circuit.</li>
            </ul>
            <p className="font-medium text-slate-900">Chemistry</p>
            <ul className="list-disc list-inside space-y-2">
              <li>Balance the reaction: Fe + H<sub>2</sub>SO<sub>4</sub> → FeSO<sub>4</sub> + H<sub>2</sub>.</li>
              <li>Define pH and explain how it changes during neutralisation.</li>
            </ul>
            <p className="font-medium text-slate-900">Biology</p>
            <ul className="list-disc list-inside space-y-2">
              <li>Compare aerobic and anaerobic respiration with one example each.</li>
              <li>Explain the role of DNA in heredity and why offspring resemble their parents.</li>
            </ul>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900 mb-4">Recommended References</h2>
          <ul className="space-y-3 text-slate-700 leading-7">
            {REFERENCES.map((ref) => (
              <li key={ref.title}>
                <a href={ref.href} target="_blank" rel="noreferrer" className="font-semibold text-indigo-600 hover:underline">
                  {ref.title}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-slate-500">
            These references are widely used for science exam preparation. Start with NCERT text, then practice
            sample papers and watch concept videos for topics you find difficult.
          </p>
        </div>
      </section>
    </div>
  );
}

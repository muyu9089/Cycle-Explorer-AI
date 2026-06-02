const principles = [
  "AI 只能选择候选 Segment",
  "AI 不直接生成坐标",
  "路线必须通过 Validator",
  "GPX 只能由有效路线导出"
];

export default function Home() {
  return (
    <main className="min-h-screen px-6 py-8">
      <section className="mx-auto flex max-w-5xl flex-col gap-8">
        <header className="flex flex-col gap-3 border-b border-stone-300 pb-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">REQ-001 Project Init</p>
          <h1 className="text-4xl font-semibold text-stone-950">Cycle Explorer AI</h1>
          <p className="max-w-2xl text-base leading-7 text-stone-700">
            A project skeleton for an AI-assisted cycling route explorer. The MVP will compose routes from validated map-road segments, with mock/fallback support during local development.
          </p>
        </header>

        <div className="grid gap-4 md:grid-cols-2">
          {principles.map((item) => (
            <div key={item} className="rounded-lg border border-stone-300 bg-white p-5 shadow-sm">
              <p className="text-sm font-medium text-stone-900">{item}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

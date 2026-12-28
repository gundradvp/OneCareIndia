import { Printer, Download, CheckCircle2, FileCode2 } from 'lucide-react';
import { DEVELOPED_FEATURES } from '../data/developedFeatures';

export function FeatureDocsPage() {
  function handlePrintPdf() {
    window.print();
  }

  function handleDownloadMarkdown() {
    const lines: string[] = [
      '# OneCare India (Sandhya) — Developed Features & Release Log',
      `Generated: ${new Date().toISOString().slice(0, 10)}`,
      '',
    ];

    for (const rel of DEVELOPED_FEATURES) {
      lines.push(`## ${rel.version} — ${rel.title} (${rel.date})`);
      lines.push(rel.summary);
      lines.push('');
      for (const item of rel.items) {
        lines.push(`- **[${item.area}] ${item.name}**${item.routeOrFile ? ` (\`${item.routeOrFile}\`)` : ''}: ${item.details}`);
      }
      lines.push('');
    }

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'OneCare_India_Developed_Features.md';
    a.click();
    URL.revokeObjectURL(url);
  }

  const totalFeatures = DEVELOPED_FEATURES.reduce((acc, r) => acc + r.items.length, 0);

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-10">
      {/* Header & Export Actions (hidden in print) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs print:shadow-none print:border-none">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-brand-700 bg-brand-50 px-2.5 py-0.5 rounded-full">
            <FileCode2 className="w-3.5 h-3.5" />
            Live Release Documentation • {totalFeatures} Features Built
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-2">
            OneCare India (Sandhya) — What Is Developed
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Automatically updated with every new feature, route, API, and database change.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 print:hidden shrink-0">
          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 transition shadow-xs"
          >
            <Printer className="w-4 h-4" />
            Save / Print PDF
          </button>
          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 transition"
          >
            <Download className="w-4 h-4" />
            Download .MD
          </button>
        </div>
      </div>

      {/* Release Timeline */}
      <div className="space-y-5">
        {DEVELOPED_FEATURES.map((release) => (
          <section
            key={release.version}
            className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-xs print:break-inside-avoid"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-100 text-sky-800">
                    {release.version}
                  </span>
                  <h2 className="text-base sm:text-lg font-bold text-slate-900">{release.title}</h2>
                </div>
                <p className="text-xs text-slate-600 mt-1">{release.summary}</p>
              </div>
              <span className="text-xs font-medium text-slate-500">{release.date}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {release.items.map((item) => (
                <div key={item.name} className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      {item.name}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600 shrink-0">
                      {item.area}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.details}</p>
                  {item.routeOrFile && (
                    <p className="text-[11px] font-mono text-sky-700">{item.routeOrFile}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

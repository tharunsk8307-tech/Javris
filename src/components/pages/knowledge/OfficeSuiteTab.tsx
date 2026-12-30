import React, { useState, useRef } from 'react';
import {
  FileText,
  Table,
  Presentation,
  Upload,
  Download,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  parseSpreadsheetFile,
  computeSpreadsheetStats,
  exportDocxFile,
  exportPptxFile,
  ColumnStat,
} from '../../../utils/officeFileUtils';
import { WorkspaceDocument } from './types';

interface DocSection {
  heading: string;
  body: string;
}

interface SlideItem {
  title: string;
  bullets: string[];
  callout: string;
  speakerNotes: string;
}

const SAMPLE_SHEET_HEADERS = ['Month', 'Revenue_USD', 'Expenses_USD', 'Active_Users'];
const SAMPLE_SHEET_ROWS: Record<string, string | number>[] = [
  { Month: 'Jan', Revenue_USD: 42500, Expenses_USD: 28100, Active_Users: 1240 },
  { Month: 'Feb', Revenue_USD: 48900, Expenses_USD: 29400, Active_Users: 1410 },
  { Month: 'Mar', Revenue_USD: 53200, Expenses_USD: 30200, Active_Users: 1680 },
  { Month: 'Apr', Revenue_USD: 61800, Expenses_USD: 31900, Active_Users: 1950 },
  { Month: 'May', Revenue_USD: 70400, Expenses_USD: 34100, Active_Users: 2320 },
  { Month: 'Jun', Revenue_USD: 79100, Expenses_USD: 35800, Active_Users: 2740 },
];

export const OfficeSuiteTab: React.FC<{
  onAddDocument: (doc: WorkspaceDocument) => void;
}> = ({ onAddDocument }) => {
  const [subMode, setSubMode] = useState<'document' | 'excel' | 'ppt'>('document');
  const [loading, setLoading] = useState(false);

  // 1. Document Generation State
  const [docType, setDocType] = useState('Technical Specification');
  const [docPrompt, setDocPrompt] = useState('Architecture & Deployment Proposal for Autonomous AI Workspace');
  const [docTitle, setDocTitle] = useState('Autonomous AI Workspace — Technical Proposal');
  const [docSubtitle, setDocSubtitle] = useState('Prepared for Engineering Leadership');
  const [docSections, setDocSections] = useState<DocSection[]>([
    {
      heading: '1. Executive Overview',
      body: 'This proposal outlines an integrated AI workstation unifying voice intelligence, automated document analysis, live software synthesis, and hardware monitoring.',
    },
    {
      heading: '2. Core Architecture',
      body: 'Frontend modules communicate with a hardened Express backend proxy executing structured multimodal requests and telemetry aggregation.',
    },
    {
      heading: '3. Delivery Milestones',
      body: 'Phase 1 covers voice and coding pipelines; Phase 2 deploys PDF/DOCX/XLSX/PPTX automation and productivity reporting.',
    },
  ]);

  // 2. Excel Data Analysis State
  const sheetInputRef = useRef<HTMLInputElement>(null);
  const [sheetName, setSheetName] = useState('H1_Revenue_Telemetry.csv');
  const [headers, setHeaders] = useState<string[]>(SAMPLE_SHEET_HEADERS);
  const [rows, setRows] = useState<Record<string, string | number>[]>(SAMPLE_SHEET_ROWS);
  const [excelPrompt, setExcelPrompt] = useState('Analyze profit margin growth, spot anomalies, and suggest Excel formulas');
  const [excelAnalysis, setExcelAnalysis] = useState<{
    executiveInsight: string;
    trends: string[];
    anomalies: string[];
    recommendedFormulas: { purpose: string; formula: string }[];
  }>({
    executiveInsight: 'Revenue grew +86.1% from Jan ($42.5k) to Jun ($79.1k) while expenses grew only +27.4%, expanding net margin substantially.',
    trends: ['Consistent month-over-month acceleration in active users (+121% across H1).', 'Operating leverage improved each consecutive month.'],
    anomalies: ['March to April saw the steepest single-month revenue jump (+16.2%).'],
    recommendedFormulas: [
      { purpose: 'Net Profit Column', formula: '=B2-C2' },
      { purpose: 'Gross Margin %', formula: '=(B2-C2)/B2' },
    ],
  });

  // 3. PowerPoint Generation State
  const [pptPrompt, setPptPrompt] = useState('Q4 AI Platform Growth, System Reliability & Product Roadmap');
  const [deckTitle, setDeckTitle] = useState('AI Platform Executive Briefing');
  const [deckSubtitle, setDeckSubtitle] = useState('Quarterly Performance & Roadmap');
  const [slides, setSlides] = useState<SlideItem[]>([
    {
      title: 'Platform Adoption & Reach',
      bullets: ['Active developer workspaces increased 121% in H1', 'Zero critical downtime events across core API endpoints', 'Sub-second structured response latency'],
      callout: '+121% Growth',
      speakerNotes: 'Highlight adoption momentum and architectural stability.',
    },
    {
      title: 'Unified Engineering Capabilities',
      bullets: ['Polyglot coding assistant across Python, JS, C++, and Java', 'Live API tester and automated security code review', 'Interactive project & website generation'],
      callout: '12 Engineering Modules',
      speakerNotes: 'Walk through developer productivity improvements.',
    },
    {
      title: 'Next Quarter Priorities',
      bullets: ['Expand real-time document RAG search accuracy', 'Streamline one-click Office DOCX and PPTX exports', 'Introduce team shared workspace templates'],
      callout: 'Q4 Roadmap',
      speakerNotes: 'Outline next 90-day deliverables clearly.',
    },
  ]);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);

  const stats: ColumnStat[] = computeSpreadsheetStats(headers, rows);
  const primaryNumericStat = stats.find((s) => s.isNumeric) || null;

  const handleGenerateDocument = async () => {
    if (!docPrompt.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/knowledge/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'document_gen',
          prompt: docPrompt,
          extra: { docType },
        }),
      });
      const data = await res.json();
      if (Array.isArray(data?.sections)) {
        setDocTitle(data.title || docPrompt);
        setDocSubtitle(data.subtitle || docType);
        setDocSections(data.sections);
        onAddDocument({
          id: 'docgen-' + Date.now(),
          name: `${(data.title || docPrompt).slice(0, 30)}.docx`,
          type: 'DOCX',
          size: 'Generated',
          content: data.sections.map((s: DocSection) => `${s.heading}\n${s.body}`).join('\n\n'),
          indexedAt: 'Just now',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSpreadsheetUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await parseSpreadsheetFile(file);
      setSheetName(file.name);
      setHeaders(parsed.headers);
      setRows(parsed.rows);
      onAddDocument({
        id: 'sheet-' + Date.now(),
        name: file.name,
        type: 'CSV/XLSX',
        size: `${parsed.rows.length} rows`,
        content: `${parsed.headers.join(', ')}\n` + parsed.rows.slice(0, 10).map((r) => parsed.headers.map((h) => r[h]).join(', ')).join('\n'),
        indexedAt: 'Just now',
      });
    } catch (err: any) {
      setExcelAnalysis((prev) => ({
        ...prev,
        executiveInsight: err?.message || 'Unable to parse spreadsheet.',
      }));
    }
    e.target.value = '';
  };

  const handleAnalyzeExcel = async () => {
    setLoading(true);
    const statsSummary = stats
      .map((s) =>
        s.isNumeric
          ? `${s.column}: count=${s.count}, sum=${s.sum}, mean=${s.mean}, min=${s.min}, max=${s.max}`
          : `${s.column}: non-empty=${s.count}`
      )
      .join('\n');
    const sampleRowsText = JSON.stringify(rows.slice(0, 12));
    try {
      const res = await fetch('/api/knowledge/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'excel_analyze',
          prompt: excelPrompt,
          content: `Spreadsheet: ${sheetName}\nColumn Statistics:\n${statsSummary}\nSample Rows:\n${sampleRowsText}`,
        }),
      });
      const data = await res.json();
      if (data?.executiveInsight) {
        setExcelAnalysis({
          executiveInsight: data.executiveInsight,
          trends: Array.isArray(data.trends) ? data.trends : [],
          anomalies: Array.isArray(data.anomalies) ? data.anomalies : [],
          recommendedFormulas: Array.isArray(data.recommendedFormulas) ? data.recommendedFormulas : [],
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePpt = async () => {
    if (!pptPrompt.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/knowledge/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'pptx_gen',
          prompt: pptPrompt,
        }),
      });
      const data = await res.json();
      if (Array.isArray(data?.slides) && data.slides.length > 0) {
        setDeckTitle(data.deckTitle || pptPrompt);
        setDeckSubtitle(data.subtitle || '');
        setSlides(data.slides);
        setActiveSlideIdx(0);
        onAddDocument({
          id: 'ppt-' + Date.now(),
          name: `${(data.deckTitle || pptPrompt).slice(0, 28)}.pptx`,
          type: 'PPTX',
          size: `${data.slides.length} slides`,
          content: data.slides.map((s: SlideItem) => `${s.title}: ${s.bullets.join(' ')}`).join('\n'),
          indexedAt: 'Just now',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const currentSlide = slides[activeSlideIdx] || slides[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-900/90 border border-slate-800">
        {[
          { id: 'document', label: 'Document Generation (.DOCX)', icon: FileText },
          { id: 'excel', label: 'Excel Data Analysis (.XLSX / .CSV)', icon: Table },
          { id: 'ppt', label: 'PowerPoint Generation (.PPTX)', icon: Presentation },
        ].map((item) => {
          const Icon = item.icon;
          const active = subMode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubMode(item.id as any)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                active ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. Document Generation (.DOCX / .MD) */}
      {subMode === 'document' && (
        <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
          <div className="flex flex-col sm:flex-row gap-2">
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-cyan-200"
            >
              <option value="Technical Specification">Technical Specification</option>
              <option value="Executive Proposal">Executive Proposal</option>
              <option value="Standard Operating Procedure">SOP Guide</option>
              <option value="Research Brief">Research Brief</option>
            </select>
            <input
              type="text"
              value={docPrompt}
              onChange={(e) => setDocPrompt(e.target.value)}
              placeholder="Describe the document you want to generate..."
              className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="button"
              onClick={handleGenerateDocument}
              disabled={loading}
              className="px-4 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer shrink-0"
            >
              {loading ? 'Authoring...' : 'Generate Document'}
            </button>
          </div>

          <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
              <div>
                <div className="text-sm font-bold text-cyan-200">{docTitle}</div>
                <div className="text-[11px] text-slate-400">{docSubtitle}</div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => exportDocxFile(docTitle, docSubtitle, docSections, `${docTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.docx`)}
                  className="flex items-center gap-1 px-3 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export .DOCX</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const md = `# ${docTitle}\n_${docSubtitle}_\n\n` + docSections.map((s) => `## ${s.heading}\n\n${s.body}`).join('\n\n');
                    const blob = new Blob([md], { type: 'text/markdown' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'document.md';
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="px-3 py-1.5 rounded bg-slate-800 border border-slate-700 text-xs text-cyan-300 cursor-pointer"
                >
                  Export .MD
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {docSections.map((sec, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="text-xs font-bold text-cyan-300">{sec.heading}</div>
                  <textarea
                    value={sec.body}
                    onChange={(e) =>
                      setDocSections((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, body: e.target.value } : item))
                      )
                    }
                    rows={3}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. Excel Data Analysis (.XLSX / .CSV) */}
      {subMode === 'excel' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs">
                <span className="font-bold text-cyan-200">{sheetName}</span>
                <span className="text-slate-400 ml-2">
                  · {rows.length} rows · {headers.length} columns
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  ref={sheetInputRef}
                  type="file"
                  accept=".xlsx,.csv,.tsv,.json"
                  onChange={handleSpreadsheetUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => sheetInputRef.current?.click()}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-cyan-200 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload .XLSX / .CSV</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={excelPrompt}
                onChange={(e) => setExcelPrompt(e.target.value)}
                placeholder="Ask a question about trends, totals, outliers, or Excel formulas..."
                className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
              />
              <button
                type="button"
                onClick={handleAnalyzeExcel}
                disabled={loading}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{loading ? 'Analyzing...' : 'Analyze Data'}</span>
              </button>
            </div>

            {/* Computed Numeric Column Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs tabular-nums">
              {stats
                .filter((s) => s.isNumeric)
                .slice(0, 3)
                .map((s) => (
                  <div key={s.column} className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                    <div className="text-cyan-300 font-bold truncate">{s.column}</div>
                    <div className="text-[11px] text-slate-400 mt-1">
                      Sum: {s.sum.toLocaleString()} · Avg: {s.mean.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Min: {s.min.toLocaleString()} · Max: {s.max.toLocaleString()}
                    </div>
                  </div>
                ))}
            </div>

            {/* Visual Column Bar Chart */}
            {primaryNumericStat && primaryNumericStat.values.length > 0 && (
              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
                <div className="text-[11px] font-bold text-slate-300">
                  Visual Distribution: {primaryNumericStat.column}
                </div>
                <div className="flex items-end gap-2 h-28 pt-2">
                  {rows.slice(0, 12).map((row, idx) => {
                    const val = Number(row[primaryNumericStat.column]) || 0;
                    const pct = primaryNumericStat.max > 0 ? Math.max(6, Math.round((val / primaryNumericStat.max) * 100)) : 10;
                    const label = String(row[headers[0]] ?? `#${idx + 1}`);
                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-1 min-w-0">
                        <div className="w-full flex items-end justify-center h-20">
                          <div
                            className="w-full max-w-[36px] rounded-t bg-cyan-500/80 border border-cyan-300/60"
                            style={{ height: `${pct}%` }}
                            title={`${label}: ${val}`}
                          />
                        </div>
                        <span className="text-[10px] text-slate-400 truncate max-w-full">{label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Data Preview Table */}
            <div className="overflow-x-auto border border-slate-800 rounded-lg max-h-52">
              <table className="w-full text-left text-xs tabular-nums">
                <thead className="bg-slate-900 text-cyan-300 border-b border-slate-800">
                  <tr>
                    {headers.map((h) => (
                      <th key={h} className="px-3 py-2 font-bold whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {rows.slice(0, 20).map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-900/50">
                      {headers.map((h) => (
                        <td key={h} className="px-3 py-1.5 text-slate-200 whitespace-nowrap">{String(row[h] ?? '')}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* AI Insights & Recommended Formulas */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs pt-1">
              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5">
                <div className="font-bold text-cyan-300">Executive Data Insights</div>
                <p className="text-slate-200">{excelAnalysis.executiveInsight}</p>
                {excelAnalysis.trends.map((t, i) => (
                  <div key={i} className="text-emerald-300">• {t}</div>
                ))}
                {excelAnalysis.anomalies.map((a, i) => (
                  <div key={i} className="text-amber-300">! {a}</div>
                ))}
              </div>
              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5">
                <div className="font-bold text-emerald-300">Recommended Excel Formulas</div>
                {excelAnalysis.recommendedFormulas.map((f, i) => (
                  <div key={i} className="p-2 rounded bg-slate-950 border border-slate-800">
                    <div className="text-[11px] text-slate-400">{f.purpose}</div>
                    <code className="text-xs text-cyan-200">{f.formula}</code>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. PowerPoint Generation (.PPTX) */}
      {subMode === 'ppt' && (
        <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-4">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={pptPrompt}
              onChange={(e) => setPptPrompt(e.target.value)}
              placeholder="Presentation topic (e.g. Investor Pitch Deck, Architecture Review)..."
              className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="button"
              onClick={handleGeneratePpt}
              disabled={loading}
              className="px-4 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer shrink-0"
            >
              {loading ? 'Designing Slides...' : 'Generate Slide Deck'}
            </button>
            <button
              type="button"
              onClick={() => exportPptxFile(deckTitle, deckSubtitle, slides, 'jarvis-deck.pptx')}
              className="flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export .PPTX</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-4 space-y-1.5">
              <div className="text-xs font-bold text-cyan-200">{deckTitle}</div>
              <div className="text-[11px] text-slate-400 pb-1">{deckSubtitle}</div>
              {slides.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveSlideIdx(idx)}
                  className={`w-full text-left p-2.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                    idx === activeSlideIdx
                      ? 'bg-cyan-950/80 border-cyan-500 text-cyan-100 font-bold'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  Slide {idx + 1}: {s.title}
                </button>
              ))}
            </div>

            {currentSlide && (
              <div className="lg:col-span-8 flex flex-col justify-between p-6 rounded-xl bg-slate-900 border border-cyan-800/70 min-h-[290px] space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base sm:text-lg font-bold text-cyan-200">
                      {currentSlide.title}
                    </h3>
                    {currentSlide.callout && (
                      <span className="text-xs font-bold text-emerald-300 shrink-0">
                        {currentSlide.callout}
                      </span>
                    )}
                  </div>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-200 list-disc list-inside">
                    {currentSlide.bullets.map((b, idx) => (
                      <li key={idx}>{b}</li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <div className="text-slate-400">
                    Notes: {currentSlide.speakerNotes}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={activeSlideIdx === 0}
                      onClick={() => setActiveSlideIdx((i) => Math.max(0, i - 1))}
                      className="p-1.5 rounded bg-slate-800 text-slate-200 disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-slate-300 tabular-nums">
                      {activeSlideIdx + 1} / {slides.length}
                    </span>
                    <button
                      type="button"
                      disabled={activeSlideIdx >= slides.length - 1}
                      onClick={() => setActiveSlideIdx((i) => Math.min(slides.length - 1, i + 1))}
                      className="p-1.5 rounded bg-slate-800 text-slate-200 disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

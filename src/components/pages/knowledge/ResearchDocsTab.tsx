import React, { useState, useRef } from 'react';
import {
  FileText,
  Upload,
  Youtube,
  BookOpen,
  Microscope,
  Search,
  Download,
  Sparkles,
  Copy,
  Check,
} from 'lucide-react';
import { extractDocxText } from '../../../utils/officeFileUtils';
import { WorkspaceDocument } from './types';

export const ResearchDocsTab: React.FC<{
  documents: WorkspaceDocument[];
  onAddDocument: (doc: WorkspaceDocument) => void;
  onUpdateNotesContext?: (notes: string) => void;
}> = ({ documents, onAddDocument, onUpdateNotesContext }) => {
  const [subMode, setSubMode] = useState<'reader' | 'youtube' | 'notes' | 'paper' | 'search'>('reader');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // PDF & DOCX Reader State
  const [selectedDocId, setSelectedDocId] = useState<string>(documents[0]?.id || '');
  const [docQuestion, setDocQuestion] = useState('Summarize the core findings and list key specifications.');
  const [docQaResult, setDocQaResult] = useState<{
    documentTitle: string;
    summary: string;
    answer: string;
    keyPoints: string[];
  } | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);

  // YouTube Lecture Summarizer State
  const [youtubeUrl, setYoutubeUrl] = useState('https://www.youtube.com/watch?v=kCc8FmEb1nY');
  const [youtubeExtraNotes, setYoutubeExtraNotes] = useState('Transformer attention architecture, self-attention Q/K/V projections, and positional embeddings.');
  const [youtubeSummary, setYoutubeSummary] = useState<{
    videoTitle: string;
    instructor: string;
    executiveSummary: string;
    chapters: { timestamp: string; heading: string; summary: string }[];
    keyTakeaways: string[];
    definitions: { term: string; meaning: string }[];
  }>({
    videoTitle: 'Deep Learning & Transformer Architecture Lecture',
    instructor: 'Lecture Archive',
    executiveSummary: 'Breaks down scaled dot-product self-attention, multi-head projections, residual connections, and autoregressive token generation.',
    chapters: [
      { timestamp: '00:00', heading: 'Tokenization & Embeddings', summary: 'Mapping subword tokens into continuous dense vector spaces.' },
      { timestamp: '14:20', heading: 'Self-Attention Mechanism', summary: 'Computing attention weights via softmax((QK^T) / sqrt(d_k))V.' },
      { timestamp: '32:10', heading: 'Feed-Forward & LayerNorm', summary: 'Stabilizing deep residual blocks for gradient flow.' },
    ],
    keyTakeaways: [
      'Scaling by 1/sqrt(d_k) prevents softmax saturation in high dimensions.',
      'Causal masking ensures autoregressive tokens attend only to previous positions.',
    ],
    definitions: [
      { term: 'Multi-Head Attention', meaning: 'Parallel attention projections attending to distinct syntactic and semantic subspaces.' },
    ],
  });

  // Automatic Notes Generator State
  const [notesTopic, setNotesTopic] = useState('Transformer Self-Attention Study Notes');
  const [notesResult, setNotesResult] = useState({
    title: 'Cornell Study Notes: Attention Is All You Need',
    summary: 'Self-attention replaces recurrence by modeling pairwise token interactions in O(1) sequential steps.',
    keyTerms: [
      { term: 'Query / Key / Value', definition: 'Learned linear projections driving attention similarity scores.' },
      { term: 'Positional Encoding', definition: 'Injects token sequence order into permutation-invariant attention.' },
    ],
    structuredBullets: [
      'Captures long-range dependencies without vanishing recurrent gradients.',
      'Parallelizes matrix multiplications across GPUs during training.',
    ],
    reviewQuestions: ['Why are sinusoidal or rotary embeddings required in Transformers?'],
    markdown: '# Attention Is All You Need\n\n- Self-attention models pairwise dependencies in parallel.\n- Multi-head projections attend across subspaces.',
  });

  // Research Paper Analyzer State
  const [paperTopic, setPaperTopic] = useState('Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks');
  const [paperResult, setPaperResult] = useState({
    paperTitle: 'Retrieval-Augmented Generation (Lewis et al.)',
    abstractSummary: 'Combines parametric seq2seq generation with non-parametric dense vector retrieval from Wikipedia.',
    methodology: 'Dual-encoder Dense Passage Retrieval (DPR) paired with a BART generator marginalizing over top-k retrieved documents.',
    keyFindings: ['Outperforms purely parametric models on open-domain QA benchmarks.', 'Knowledge base can be updated at runtime without retraining weights.'],
    limitations: ['Retrieval latency increases with corpus size unless approximate nearest-neighbor indexes are tuned.'],
    citationApa: 'Lewis, P., et al. (2020). Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks. NeurIPS.',
    citationBibtex: `@inproceedings{lewis2020rag,\n  title={Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks},\n  author={Lewis, Patrick and others},\n  booktitle={NeurIPS},\n  year={2020}\n}`,
  });

  // File Search State
  const [fileSearchQuery, setFileSearchQuery] = useState('');

  const activeDoc = documents.find((d) => d.id === selectedDocId) || documents[0];

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadStatus(`Reading ${file.name}...`);
    const lower = file.name.toLowerCase();
    const sizeLabel = file.size > 1024 * 1024 ? `${(file.size / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`;

    try {
      if (lower.endsWith('.docx')) {
        const text = await extractDocxText(file);
        const doc: WorkspaceDocument = {
          id: 'doc-' + Date.now(),
          name: file.name,
          type: 'DOCX',
          size: sizeLabel,
          content: text || '(Empty DOCX body)',
          indexedAt: 'Just now',
        };
        onAddDocument(doc);
        setSelectedDocId(doc.id);
        setUploadStatus(`Extracted ${text.length.toLocaleString()} characters from ${file.name}.`);
      } else if (lower.endsWith('.pdf')) {
        const reader = new FileReader();
        reader.onload = async (ev) => {
          const dataUrl = String(ev.target?.result || '');
          const doc: WorkspaceDocument = {
            id: 'doc-' + Date.now(),
            name: file.name,
            type: 'PDF',
            size: sizeLabel,
            content: `[PDF Document Attached: ${file.name}] Ask any question below to parse pages natively via Gemini multimodal PDF reader.`,
            fileBase64: dataUrl,
            mimeType: 'application/pdf',
            indexedAt: 'Just now',
          };
          onAddDocument(doc);
          setSelectedDocId(doc.id);
          setUploadStatus(`Loaded PDF ${file.name} (${sizeLabel}). Running automatic summary...`);

          // Auto-summarize PDF right away
          setLoading(true);
          try {
            const res = await fetch('/api/knowledge/assist', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                mode: 'document_qa',
                prompt: 'Provide an executive summary and extract key readable sections/points.',
                fileBase64: dataUrl,
                mimeType: 'application/pdf',
                extra: { fileName: file.name },
              }),
            });
            const data = await res.json();
            if (data?.summary) {
              setDocQaResult({
                documentTitle: data.documentTitle || file.name,
                summary: data.summary,
                answer: data.answer || data.summary,
                keyPoints: Array.isArray(data.keyPoints) ? data.keyPoints : [],
              });
              if (data.extractedTextPreview) {
                onUpdateNotesContext?.(data.extractedTextPreview);
              }
            }
          } finally {
            setLoading(false);
          }
        };
        reader.readAsDataURL(file);
      } else {
        const text = await file.text();
        const doc: WorkspaceDocument = {
          id: 'doc-' + Date.now(),
          name: file.name,
          type: 'TXT',
          size: sizeLabel,
          content: text,
          indexedAt: 'Just now',
        };
        onAddDocument(doc);
        setSelectedDocId(doc.id);
        setUploadStatus(`Indexed ${file.name} (${text.length.toLocaleString()} chars).`);
      }
    } catch (err: any) {
      setUploadStatus(`Read error: ${err?.message || 'Unable to parse file.'}`);
    }
    e.target.value = '';
  };

  const handleAskDocument = async () => {
    if (!activeDoc) return;
    setLoading(true);
    try {
      const res = await fetch('/api/knowledge/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'document_qa',
          prompt: docQuestion,
          content: activeDoc.content,
          fileBase64: activeDoc.fileBase64 || '',
          mimeType: activeDoc.mimeType || '',
          extra: { fileName: activeDoc.name },
        }),
      });
      const data = await res.json();
      if (data?.answer || data?.summary) {
        setDocQaResult({
          documentTitle: data.documentTitle || activeDoc.name,
          summary: data.summary || '',
          answer: data.answer || data.summary || '',
          keyPoints: Array.isArray(data.keyPoints) ? data.keyPoints : [],
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSummarizeYoutube = async () => {
    if (!youtubeUrl.trim() && !youtubeExtraNotes.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/knowledge/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'youtube',
          prompt: youtubeExtraNotes,
          extra: { url: youtubeUrl.trim() },
        }),
      });
      const data = await res.json();
      if (data?.executiveSummary) {
        setYoutubeSummary({
          videoTitle: data.videoTitle || data.youtubeMeta?.title || 'YouTube Lecture Summary',
          instructor: data.instructor || data.youtubeMeta?.author_name || 'Instructor',
          executiveSummary: data.executiveSummary,
          chapters: Array.isArray(data.chapters) ? data.chapters : [],
          keyTakeaways: Array.isArray(data.keyTakeaways) ? data.keyTakeaways : [],
          definitions: Array.isArray(data.definitions) ? data.definitions : [],
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateNotes = async () => {
    setLoading(true);
    try {
      const sourceText =
        activeDoc?.content ||
        youtubeSummary.executiveSummary ||
        notesTopic;
      const res = await fetch('/api/knowledge/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'notes',
          prompt: notesTopic,
          content: sourceText,
        }),
      });
      const data = await res.json();
      if (data?.summary) {
        setNotesResult(data);
        onUpdateNotesContext?.(data.markdown || data.summary);
        onAddDocument({
          id: 'notes-' + Date.now(),
          name: `${(data.title || notesTopic).slice(0, 32)}.md`,
          type: 'NOTES',
          size: `${Math.max(1, Math.round((data.markdown || data.summary).length / 1024))} KB`,
          content: data.markdown || data.summary,
          indexedAt: 'Just now',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzePaper = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/knowledge/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'research_paper',
          prompt: paperTopic,
          content: activeDoc?.content || '',
          fileBase64: activeDoc?.fileBase64 || '',
          mimeType: activeDoc?.mimeType || '',
        }),
      });
      const data = await res.json();
      if (data?.abstractSummary) setPaperResult(data);
    } finally {
      setLoading(false);
    }
  };

  const matchingFiles = documents.filter((d) => {
    const q = fileSearchQuery.trim().toLowerCase();
    if (!q) return true;
    return d.name.toLowerCase().includes(q) || d.content.toLowerCase().includes(q) || d.type.toLowerCase().includes(q);
  });

  const handleCopy = (id: string, txt: string) => {
    navigator.clipboard.writeText(txt);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-900/90 border border-slate-800">
        {[
          { id: 'reader', label: 'PDF & DOCX Reader', icon: FileText },
          { id: 'youtube', label: 'YouTube Lecture Summarizer', icon: Youtube },
          { id: 'notes', label: 'Automatic Notes', icon: BookOpen },
          { id: 'paper', label: 'Research Paper Analyzer', icon: Microscope },
          { id: 'search', label: `File Search (${documents.length})`, icon: Search },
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

      {/* 1. PDF & DOCX Reader */}
      {subMode === 'reader' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-4 p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
            <div className="flex items-center justify-between border-b border-cyan-950 pb-2">
              <span className="text-xs font-bold text-cyan-200">Uploaded & Indexed Files</span>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.txt,.md"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-[11px] cursor-pointer"
              >
                <Upload className="w-3 h-3" />
                <span>Upload PDF / DOCX</span>
              </button>
            </div>
            {uploadStatus && <div className="text-[11px] text-emerald-300">{uploadStatus}</div>}

            <div className="space-y-1.5 max-h-80 overflow-y-auto">
              {documents.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setSelectedDocId(doc.id)}
                  className={`w-full text-left p-2.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                    selectedDocId === doc.id
                      ? 'bg-cyan-950/70 border-cyan-500 text-cyan-100'
                      : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:bg-slate-900'
                  }`}
                >
                  <div className="font-bold truncate">{doc.name}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {doc.type} · {doc.size} · {doc.indexedAt}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={docQuestion}
                onChange={(e) => setDocQuestion(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAskDocument()}
                placeholder="Ask a question about the selected PDF or DOCX..."
                className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
              />
              <button
                type="button"
                onClick={handleAskDocument}
                disabled={loading}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{loading ? 'Reading...' : 'Analyze / Ask'}</span>
              </button>
            </div>

            {docQaResult && (
              <div className="p-3 rounded-lg bg-slate-900 border border-cyan-900/60 space-y-2 text-xs">
                <div className="font-bold text-cyan-200">{docQaResult.documentTitle}</div>
                <p className="text-slate-200 leading-relaxed">{docQaResult.answer}</p>
                {docQaResult.keyPoints.length > 0 && (
                  <ul className="list-disc list-inside text-[11px] text-emerald-300 space-y-0.5">
                    {docQaResult.keyPoints.map((kp, i) => (
                      <li key={i}>{kp}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {activeDoc && (
              <div className="space-y-1">
                <div className="text-[11px] text-slate-400">Extracted Content Preview ({activeDoc.name})</div>
                <pre className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 text-xs text-slate-200 whitespace-pre-wrap max-h-64 overflow-y-auto leading-relaxed">
                  {activeDoc.content}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. YouTube Lecture Summarizer */}
      {subMode === 'youtube' && (
        <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
            <input
              type="text"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="Paste YouTube lecture URL..."
              className="md:col-span-5 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
            />
            <input
              type="text"
              value={youtubeExtraNotes}
              onChange={(e) => setYoutubeExtraNotes(e.target.value)}
              placeholder="Lecture topic or pasted transcript snippet..."
              className="md:col-span-5 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="button"
              onClick={handleSummarizeYoutube}
              disabled={loading}
              className="md:col-span-2 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer"
            >
              {loading ? 'Summarizing...' : 'Summarize'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-2 border-t border-slate-800 text-xs">
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
              <div className="font-bold text-cyan-200">
                {youtubeSummary.videoTitle} · <span className="text-slate-400 font-normal">{youtubeSummary.instructor}</span>
              </div>
              <p className="text-slate-200 leading-relaxed">{youtubeSummary.executiveSummary}</p>
              <div className="font-semibold text-cyan-300 pt-1">Lecture Chapters</div>
              {youtubeSummary.chapters.map((ch, idx) => (
                <div key={idx} className="bg-slate-950 p-2 rounded border border-slate-800">
                  <div className="font-bold text-emerald-300">
                    {ch.timestamp} — {ch.heading}
                  </div>
                  <div className="text-[11px] text-slate-300">{ch.summary}</div>
                </div>
              ))}
            </div>
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
              <div className="font-bold text-cyan-300">Key Takeaways & Definitions</div>
              <ul className="list-disc list-inside text-slate-200 space-y-1">
                {youtubeSummary.keyTakeaways.map((kt, idx) => (
                  <li key={idx}>{kt}</li>
                ))}
              </ul>
              {youtubeSummary.definitions.map((d, idx) => (
                <div key={idx} className="p-2 rounded bg-slate-950 border border-slate-800 text-[11px]">
                  <span className="font-bold text-cyan-200">{d.term}: </span>
                  <span className="text-slate-300">{d.meaning}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3. Automatic Notes Generation */}
      {subMode === 'notes' && (
        <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={notesTopic}
              onChange={(e) => setNotesTopic(e.target.value)}
              placeholder="Title or focus area for automatic Cornell notes..."
              className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="button"
              onClick={handleGenerateNotes}
              disabled={loading}
              className="px-4 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer"
            >
              {loading ? 'Generating Notes...' : 'Generate Structured Notes'}
            </button>
            <button
              type="button"
              onClick={() => {
                const blob = new Blob([notesResult.markdown], { type: 'text/markdown' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'study-notes.md';
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-cyan-300 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export .md</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-2 border-t border-slate-800 text-xs">
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
              <div className="font-bold text-cyan-200">{notesResult.title}</div>
              <p className="text-slate-300">{notesResult.summary}</p>
              <div className="font-semibold text-emerald-300 pt-1">Key Terms</div>
              {notesResult.keyTerms.map((kt, idx) => (
                <div key={idx} className="text-[11px] bg-slate-950 p-2 rounded border border-slate-800">
                  <span className="font-bold text-cyan-200">{kt.term}: </span>
                  <span className="text-slate-300">{kt.definition}</span>
                </div>
              ))}
            </div>
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
              <div className="font-semibold text-cyan-300">Bullet Takeaways</div>
              <ul className="list-disc list-inside text-slate-200 space-y-1">
                {notesResult.structuredBullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
              <div className="font-semibold text-amber-300 pt-1">Self-Review Questions</div>
              <ul className="list-disc list-inside text-slate-300 space-y-1">
                {notesResult.reviewQuestions.map((rq, i) => (
                  <li key={i}>{rq}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* 4. Research Paper Analyzer */}
      {subMode === 'paper' && (
        <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={paperTopic}
              onChange={(e) => setPaperTopic(e.target.value)}
              placeholder="Enter paper title, arXiv topic, or analyze active uploaded PDF..."
              className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="button"
              onClick={handleAnalyzePaper}
              disabled={loading}
              className="px-4 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer"
            >
              {loading ? 'Analyzing...' : 'Analyze Research Paper'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-2 border-t border-slate-800 text-xs">
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
              <div className="font-bold text-cyan-200">{paperResult.paperTitle}</div>
              <p className="text-slate-300">{paperResult.abstractSummary}</p>
              <div className="font-semibold text-cyan-300">Methodology</div>
              <p className="text-slate-200">{paperResult.methodology}</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
              <div className="font-semibold text-emerald-300">Findings & Limitations</div>
              {paperResult.keyFindings.map((f, i) => (
                <div key={i} className="text-slate-200">• {f}</div>
              ))}
              {paperResult.limitations.map((l, i) => (
                <div key={i} className="text-amber-300">! {l}</div>
              ))}
              <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                <span className="text-slate-400">BibTeX Citation</span>
                <button
                  type="button"
                  onClick={() => handleCopy('bibtex', paperResult.citationBibtex)}
                  className="flex items-center gap-1 text-cyan-300 cursor-pointer"
                >
                  {copiedId === 'bibtex' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>Copy BibTeX</span>
                </button>
              </div>
              <pre className="p-2 rounded bg-slate-950 border border-slate-800 text-[11px] text-slate-300 overflow-x-auto">
                {paperResult.citationBibtex}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* 5. Full-Text Workspace File Search */}
      {subMode === 'search' && (
        <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-cyan-400 shrink-0" />
            <input
              type="text"
              value={fileSearchQuery}
              onChange={(e) => setFileSearchQuery(e.target.value)}
              placeholder="Search across uploaded PDFs, DOCX files, study notes, spreadsheets, and decks..."
              className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="space-y-2">
            {matchingFiles.map((doc) => (
              <div
                key={doc.id}
                className="p-3 rounded-lg bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-bold text-cyan-200 truncate">{doc.name}</div>
                  <div className="text-[11px] text-slate-400">
                    {doc.type} · {doc.size} · Indexed {doc.indexedAt}
                  </div>
                  <div className="text-[11px] text-slate-300 mt-1 line-clamp-2">{doc.content}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDocId(doc.id);
                    setSubMode('reader');
                  }}
                  className="px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-300 text-[11px] cursor-pointer shrink-0"
                >
                  Open File
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

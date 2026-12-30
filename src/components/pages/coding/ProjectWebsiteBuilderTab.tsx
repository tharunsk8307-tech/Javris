import React, { useState } from 'react';
import {
  FolderTree,
  Globe,
  Cpu,
  Copy,
  Check,
  Download,
  FileCode2,
  Eye,
  Code2,
  Monitor,
  Smartphone,
  Sparkles,
  Terminal,
} from 'lucide-react';

interface GeneratedFile {
  path: string;
  language: string;
  purpose: string;
  content: string;
}

interface ProjectStructureResult {
  projectName: string;
  architectureSummary: string;
  setupCommands: string[];
  files: GeneratedFile[];
}

interface WebsiteResult {
  siteTitle: string;
  summary: string;
  features: string[];
  html: string;
}

interface AiAppResult {
  appName: string;
  summary: string;
  recommendedModel: string;
  systemPromptDesign: string;
  files: GeneratedFile[];
  envExample: string;
}

export const ProjectWebsiteBuilderTab: React.FC<{
  selectedLanguage: string;
  onLoadFileToEditor?: (code: string) => void;
}> = ({ selectedLanguage, onLoadFileToEditor }) => {
  const [builderMode, setBuilderMode] = useState<'project' | 'website' | 'ai_app'>('project');
  const [prompt, setPrompt] = useState('Full-stack task tracker with FastAPI backend, authentication, and React dashboard');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  // Project Structure State
  const [projectResult, setProjectResult] = useState<ProjectStructureResult>({
    projectName: 'jarvis-microservice-starter',
    architectureSummary: 'Modular service layout separating API routes, domain services, schema validation, and automated tests.',
    setupCommands: ['npm install', 'npm run dev', 'npm test'],
    files: [
      {
        path: 'src/index.ts',
        language: 'typescript',
        purpose: 'Application entry & server startup',
        content: `import express from 'express';\nimport { healthRouter } from './routes/health';\n\nconst app = express();\napp.use(express.json());\napp.use('/api/health', healthRouter);\n\napp.listen(3000, () => console.log('Service running on port 3000'));`,
      },
      {
        path: 'src/routes/health.ts',
        language: 'typescript',
        purpose: 'Service health check router',
        content: `import { Router } from 'express';\n\nexport const healthRouter = Router();\nhealthRouter.get('/', (_req, res) => {\n  res.json({ ok: true, uptime: process.uptime() });\n});`,
      },
      {
        path: 'tests/health.test.ts',
        language: 'typescript',
        purpose: 'Automated route verification tests',
        content: `import { describe, it, expect } from 'vitest';\n\ndescribe('Health endpoint', () => {\n  it('returns positive uptime', () => {\n    expect(process.uptime()).toBeGreaterThanOrEqual(0);\n  });\n});`,
      },
      {
        path: 'package.json',
        language: 'json',
        purpose: 'Dependencies and scripts',
        content: `{\n  "name": "jarvis-microservice-starter",\n  "version": "1.0.0",\n  "scripts": {\n    "dev": "tsx src/index.ts",\n    "test": "vitest run"\n  }\n}`,
      },
    ],
  });
  const [selectedProjectFileIdx, setSelectedProjectFileIdx] = useState(0);

  // Website Generator State
  const [websiteResult, setWebsiteResult] = useState<WebsiteResult>({
    siteTitle: 'Orbital Telemetry Landing Page',
    summary: 'Responsive single-file showcase ready for live preview or HTML export.',
    features: ['Responsive layout grid', 'Interactive status toggle', 'High-contrast dark typography'],
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Aether Engineering Studio</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: system-ui, -apple-system, sans-serif; background: #090d16; color: #e2e8f0; line-height: 1.6; }
    header { max-width: 1040px; margin: 0 auto; padding: 24px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #1e293b; }
    .brand { font-weight: 700; font-size: 1.1rem; color: #38bdf8; }
    nav a { color: #94a3b8; text-decoration: none; margin-left: 20px; font-size: 0.9rem; }
    nav a:hover { color: #f8fafc; }
    .hero { max-width: 1040px; margin: 0 auto; padding: 64px 24px 48px; }
    .kicker { color: #38bdf8; font-size: 0.85rem; font-weight: 600; margin-bottom: 10px; }
    h1 { font-size: clamp(2rem, 4vw, 3.2rem); line-height: 1.15; margin-bottom: 16px; max-width: 18ch; }
    .lead { color: #94a3b8; max-width: 58ch; margin-bottom: 28px; }
    .cta { background: #06b6d4; color: #020617; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 700; cursor: pointer; font-size: 0.95rem; }
    .grid { max-width: 1040px; margin: 0 auto; padding: 24px; display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 20px; }
    .card { background: #0f172a; border: 1px solid #1e293b; border-radius: 12px; padding: 20px; }
    .card h3 { font-size: 1.05rem; margin-bottom: 8px; color: #f8fafc; }
    .card p { font-size: 0.9rem; color: #94a3b8; }
    #feedback { margin-top: 16px; font-size: 0.9rem; color: #34d399; }
  </style>
</head>
<body>
  <header>
    <div class="brand">Aether Systems</div>
    <nav>
      <a href="#features">Capabilities</a>
      <a href="#preview">Architecture</a>
    </nav>
  </header>
  <section class="hero">
    <div class="kicker">Production Web Builder</div>
    <h1>Autonomous systems designed with precision.</h1>
    <p class="lead">Inspect, preview, and export complete single-file responsive web experiences right inside your coding workbench.</p>
    <button class="cta" onclick="document.getElementById('feedback').textContent='Deployment readiness verified cleanly.'">Verify Launch Readiness</button>
    <div id="feedback"></div>
  </section>
  <section id="features" class="grid">
    <div class="card"><h3>Responsive Grid</h3><p>Adapts seamlessly across desktop monitors, tablets, and mobile screens.</p></div>
    <div class="card"><h3>Zero Build Overhead</h3><p>Clean semantic HTML5, modern CSS variables, and interactive vanilla scripts.</p></div>
    <div class="card"><h3>Instant Export</h3><p>Download ready-to-host HTML or copy snippets straight to your repository.</p></div>
  </section>
</body>
</html>`,
  });
  const [websiteViewMode, setWebsiteViewMode] = useState<'preview' | 'code'>('preview');
  const [viewportWidth, setViewportWidth] = useState<'desktop' | 'mobile'>('desktop');

  // AI Application Generator State
  const [aiAppResult, setAiAppResult] = useState<AiAppResult>({
    appName: 'Gemini Document Analyst',
    summary: 'Full-stack Express + React AI application using @google/genai server-side routes.',
    recommendedModel: 'gemini-4-hydrogen',
    systemPromptDesign: 'Analyze user-provided documents concisely and output structured key findings with confidence notes.',
    envExample: 'GEMINI_API_KEY=your_api_key_here\nPORT=3000',
    files: [
      {
        path: 'server/aiRoute.ts',
        language: 'typescript',
        purpose: 'Server-side Gemini API endpoint',
        content: `import express from 'express';\nimport { GoogleGenAI } from '@google/genai';\n\nconst router = express.Router();\nconst ai = new GoogleGenAI({\n  apiKey: process.env.GEMINI_API_KEY,\n  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },\n});\n\nrouter.post('/analyze', async (req, res) => {\n  try {\n    const { documentText } = req.body;\n    const response = await ai.models.generateContent({\n      model: 'gemini-4-hydrogen',\n      contents: [{ role: 'user', parts: [{ text: documentText }] }],\n    });\n    res.json({ analysis: response.text });\n  } catch (err: any) {\n    res.status(500).json({ error: err.message });\n  }\n});\n\nexport default router;`,
      },
      {
        path: 'src/hooks/useAiAnalyst.ts',
        language: 'typescript',
        purpose: 'React hook calling backend proxy route',
        content: `import { useState } from 'react';\n\nexport function useAiAnalyst() {\n  const [result, setResult] = useState('');\n  const [loading, setLoading] = useState(false);\n\n  const analyze = async (documentText: string) => {\n    setLoading(true);\n    try {\n      const res = await fetch('/api/analyze', {\n        method: 'POST',\n        headers: { 'Content-Type': 'application/json' },\n        body: JSON.stringify({ documentText }),\n      });\n      const data = await res.json();\n      setResult(data.analysis || '');\n    } finally {\n      setLoading(false);\n    }\n  };\n\n  return { result, loading, analyze };\n}`,
      },
    ],
  });
  const [selectedAiFileIdx, setSelectedAiFileIdx] = useState(0);

  const handleCopy = (label: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPath(label);
    setTimeout(() => setCopiedPath(null), 1800);
  };

  const handleDownloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsLoading(true);
    setErrorMsg(null);
    const modeMap = {
      project: 'project_structure',
      website: 'website',
      ai_app: 'ai_app',
    } as const;

    try {
      const res = await fetch('/api/coding/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: modeMap[builderMode],
          language: selectedLanguage,
          prompt,
        }),
      });
      if (!res.ok) throw new Error('Generation request failed');
      const data = await res.json();

      if (builderMode === 'project' && Array.isArray(data.files)) {
        setProjectResult({
          projectName: data.projectName || 'generated-project',
          architectureSummary: data.architectureSummary || '',
          setupCommands: Array.isArray(data.setupCommands) ? data.setupCommands : [],
          files: data.files,
        });
        setSelectedProjectFileIdx(0);
      } else if (builderMode === 'website' && data.html) {
        setWebsiteResult({
          siteTitle: data.siteTitle || 'Generated Website',
          summary: data.summary || '',
          features: Array.isArray(data.features) ? data.features : [],
          html: data.html,
        });
        setWebsiteViewMode('preview');
      } else if (builderMode === 'ai_app' && Array.isArray(data.files)) {
        setAiAppResult({
          appName: data.appName || 'Generated AI Application',
          summary: data.summary || '',
          recommendedModel: data.recommendedModel || 'gemini-4-hydrogen',
          systemPromptDesign: data.systemPromptDesign || '',
          files: data.files,
          envExample: data.envExample || 'GEMINI_API_KEY=',
        });
        setSelectedAiFileIdx(0);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to generate output.');
    } finally {
      setIsLoading(false);
    }
  };

  const presetPrompts: Record<'project' | 'website' | 'ai_app', string[]> = {
    project: [
      'FastAPI + PostgreSQL REST service with JWT auth and Pytest suite',
      'C++ CMake multi-threaded telemetry engine with unit tests',
      'Java Spring Boot inventory API with controller, service, repository',
    ],
    website: [
      'Minimal developer portfolio with project showcase and contact form',
      'SaaS analytics pricing and product tour landing page',
      'Cybersecurity consultancy website with interactive threat calculator',
    ],
    ai_app: [
      'AI Resume & Job Matcher using Gemini structured JSON output',
      'Voice-enabled Customer Support triage app with Gemini & Express',
      'Multimodal Image Inspector that extracts structured defect reports',
    ],
  };

  const activeProjectFile = projectResult.files[selectedProjectFileIdx] || projectResult.files[0];
  const activeAiFile = aiAppResult.files[selectedAiFileIdx] || aiAppResult.files[0];

  return (
    <div className="space-y-4">
      {/* Sub-mode Selector + Generator Prompt */}
      <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
            <button
              type="button"
              onClick={() => {
                setBuilderMode('project');
                setPrompt('Full-stack task tracker with FastAPI backend, authentication, and React dashboard');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs transition-colors cursor-pointer ${
                builderMode === 'project' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
              }`}
            >
              <FolderTree className="w-3.5 h-3.5" />
              <span>Project Structures</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setBuilderMode('website');
                setPrompt('Modern AI robotics startup landing page with interactive feature switcher');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs transition-colors cursor-pointer ${
                builderMode === 'website' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Website Generator</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setBuilderMode('ai_app');
                setPrompt('AI Meeting Summarizer and action-item extractor powered by Gemini');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs transition-colors cursor-pointer ${
                builderMode === 'ai_app' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>AI Application Generator</span>
            </button>
          </div>
          <span className="text-xs text-slate-400">
            Target stack context: {selectedLanguage}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
            placeholder="Describe the project structure, website, or AI application to build..."
            className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isLoading}
            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer shrink-0 disabled:opacity-60"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {isLoading
                ? 'Building...'
                : builderMode === 'project'
                ? 'Build Project Structure'
                : builderMode === 'website'
                ? 'Generate Website'
                : 'Generate AI App'}
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="text-slate-400">Presets:</span>
          {presetPrompts[builderMode].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setPrompt(item)}
              className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-cyan-300 cursor-pointer text-left"
            >
              {item}
            </button>
          ))}
        </div>

        {errorMsg && <div className="text-xs text-rose-300">{errorMsg}</div>}
      </div>

      {/* Mode 1: Complete Project Structure */}
      {builderMode === 'project' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-4 p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
            <div>
              <h2 className="text-sm font-bold text-cyan-200">{projectResult.projectName}</h2>
              <p className="text-xs text-slate-400 mt-1">{projectResult.architectureSummary}</p>
            </div>

            {projectResult.setupCommands.length > 0 && (
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
                <div className="text-[11px] font-semibold text-slate-300 flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Setup Commands</span>
                </div>
                {projectResult.setupCommands.map((cmd, idx) => (
                  <div key={idx} className="text-[11px] text-emerald-300 font-mono truncate">
                    $ {cmd}
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-1">
              <div className="text-[11px] font-semibold text-slate-400 pb-1">
                Project Files ({projectResult.files.length})
              </div>
              {projectResult.files.map((file, idx) => (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedProjectFileIdx(idx)}
                  className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                    idx === selectedProjectFileIdx
                      ? 'bg-cyan-950/80 border border-cyan-500/60 text-cyan-100'
                      : 'hover:bg-slate-900 text-slate-300 border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <FileCode2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span className="truncate">{file.path}</span>
                  </span>
                  <span className="text-[10px] text-slate-400 shrink-0">{file.language}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
            {activeProjectFile && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-cyan-950">
                  <div>
                    <div className="text-xs font-bold text-cyan-200">{activeProjectFile.path}</div>
                    <div className="text-[11px] text-slate-400">{activeProjectFile.purpose}</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {onLoadFileToEditor && (
                      <button
                        type="button"
                        onClick={() => onLoadFileToEditor(activeProjectFile.content)}
                        className="px-2.5 py-1 rounded bg-cyan-950 hover:bg-cyan-900 border border-cyan-700 text-[11px] text-cyan-200 cursor-pointer"
                      >
                        Open in Editor
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleCopy(activeProjectFile.path, activeProjectFile.content)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-[11px] text-slate-200 cursor-pointer"
                    >
                      {copiedPath === activeProjectFile.path ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedPath === activeProjectFile.path ? 'Copied' : 'Copy'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadFile(activeProjectFile.path.split('/').pop() || 'file.txt', activeProjectFile.content)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-[11px] text-cyan-300 cursor-pointer"
                    >
                      <Download className="w-3 h-3" />
                      <span>Download</span>
                    </button>
                  </div>
                </div>
                <pre className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 text-xs text-cyan-100 overflow-x-auto max-h-96 leading-relaxed">
                  {activeProjectFile.content}
                </pre>
              </>
            )}
          </div>
        </div>
      )}

      {/* Mode 2: Website Generator with Live Preview */}
      {builderMode === 'website' && (
        <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-cyan-950">
            <div>
              <h2 className="text-sm font-bold text-cyan-200">{websiteResult.siteTitle}</h2>
              <p className="text-xs text-slate-400">
                {websiteResult.summary}
                {websiteResult.features.length > 0 ? ` · ${websiteResult.features.join(' · ')}` : ''}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <div className="flex items-center bg-slate-900 p-0.5 rounded-lg border border-slate-800">
                <button
                  type="button"
                  onClick={() => setWebsiteViewMode('preview')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] cursor-pointer ${
                    websiteViewMode === 'preview' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-300'
                  }`}
                >
                  <Eye className="w-3 h-3" />
                  <span>Preview</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWebsiteViewMode('code')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] cursor-pointer ${
                    websiteViewMode === 'code' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-300'
                  }`}
                >
                  <Code2 className="w-3 h-3" />
                  <span>HTML Source</span>
                </button>
              </div>
              {websiteViewMode === 'preview' && (
                <div className="flex items-center bg-slate-900 p-0.5 rounded-lg border border-slate-800">
                  <button
                    type="button"
                    onClick={() => setViewportWidth('desktop')}
                    className={`p-1.5 rounded cursor-pointer ${viewportWidth === 'desktop' ? 'bg-slate-800 text-cyan-300' : 'text-slate-400'}`}
                    title="Desktop Width"
                  >
                    <Monitor className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewportWidth('mobile')}
                    className={`p-1.5 rounded cursor-pointer ${viewportWidth === 'mobile' ? 'bg-slate-800 text-cyan-300' : 'text-slate-400'}`}
                    title="Mobile Width"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={() => handleCopy('website-html', websiteResult.html)}
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-[11px] text-slate-200 cursor-pointer"
              >
                {copiedPath === 'website-html' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>Copy HTML</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownloadFile('index.html', websiteResult.html)}
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-[11px] cursor-pointer"
              >
                <Download className="w-3 h-3" />
                <span>Download index.html</span>
              </button>
            </div>
          </div>

          {websiteViewMode === 'preview' ? (
            <div className="flex justify-center bg-slate-900/80 rounded-lg border border-slate-800 p-2">
              <iframe
                title={websiteResult.siteTitle}
                srcDoc={websiteResult.html}
                sandbox="allow-scripts"
                className={`h-[440px] rounded border border-slate-700 bg-slate-950 transition-all ${
                  viewportWidth === 'mobile' ? 'w-[375px]' : 'w-full'
                }`}
              />
            </div>
          ) : (
            <textarea
              value={websiteResult.html}
              onChange={(e) => setWebsiteResult((prev) => ({ ...prev, html: e.target.value }))}
              rows={18}
              spellCheck={false}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-3 text-xs text-cyan-200 focus:outline-none focus:border-cyan-400"
            />
          )}
        </div>
      )}

      {/* Mode 3: AI Application Generator */}
      {builderMode === 'ai_app' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-4 p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
            <div>
              <h2 className="text-sm font-bold text-cyan-200">{aiAppResult.appName}</h2>
              <div className="text-[11px] text-slate-400 mt-1">
                Model: {aiAppResult.recommendedModel}
              </div>
              <p className="text-xs text-slate-300 mt-2">{aiAppResult.summary}</p>
            </div>

            <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
              <div className="text-[11px] font-semibold text-cyan-300">System Instruction Design</div>
              <p className="text-[11px] text-slate-300 leading-relaxed">{aiAppResult.systemPromptDesign}</p>
            </div>

            <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
              <div className="text-[11px] font-semibold text-amber-300">.env.example</div>
              <pre className="text-[11px] text-slate-300 whitespace-pre-wrap">{aiAppResult.envExample}</pre>
            </div>

            <div className="space-y-1">
              <div className="text-[11px] font-semibold text-slate-400 pb-1">
                Generated App Files ({aiAppResult.files.length})
              </div>
              {aiAppResult.files.map((file, idx) => (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedAiFileIdx(idx)}
                  className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                    idx === selectedAiFileIdx
                      ? 'bg-cyan-950/80 border border-cyan-500/60 text-cyan-100'
                      : 'hover:bg-slate-900 text-slate-300 border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <FileCode2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span className="truncate">{file.path}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
            {activeAiFile && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-cyan-950">
                  <div>
                    <div className="text-xs font-bold text-cyan-200">{activeAiFile.path}</div>
                    <div className="text-[11px] text-slate-400">{activeAiFile.purpose}</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {onLoadFileToEditor && (
                      <button
                        type="button"
                        onClick={() => onLoadFileToEditor(activeAiFile.content)}
                        className="px-2.5 py-1 rounded bg-cyan-950 hover:bg-cyan-900 border border-cyan-700 text-[11px] text-cyan-200 cursor-pointer"
                      >
                        Open in Editor
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleCopy(activeAiFile.path, activeAiFile.content)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-[11px] text-slate-200 cursor-pointer"
                    >
                      {copiedPath === activeAiFile.path ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>Copy</span>
                    </button>
                  </div>
                </div>
                <pre className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 text-xs text-cyan-100 overflow-x-auto max-h-[420px] leading-relaxed">
                  {activeAiFile.content}
                </pre>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

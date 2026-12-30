import React, { useState } from 'react';
import {
  GitBranch,
  Terminal,
  Search,
  Copy,
  Check,
  Sparkles,
  Folder,
  FileCode2,
  ExternalLink,
  AlertTriangle,
  ShieldCheck,
} from 'lucide-react';

interface RepoInfo {
  fullName: string;
  description: string;
  stars: number;
  forks: number;
  openIssues: number;
  defaultBranch: string;
  primaryLanguage: string;
  topics: string[];
  htmlUrl: string;
  files: { name: string; path: string; type: string; size: number; htmlUrl: string }[];
}

interface GitHubAssistResult {
  title: string;
  summary: string;
  commands: { command: string; purpose: string }[];
  artifactFilename: string;
  artifactContent: string;
  checklist: string[];
}

interface TerminalResult {
  summary: string;
  primaryCommand: string;
  riskLevel: 'safe' | 'caution' | 'destructive';
  flags: { token: string; meaning: string }[];
  alternatives: { os: string; command: string }[];
  safetyNote: string;
}

export const GitHubTerminalTab: React.FC = () => {
  // GitHub Repository Assistant State
  const [repoSlug, setRepoSlug] = useState('vitejs/vite');
  const [repoInfo, setRepoInfo] = useState<RepoInfo | null>(null);
  const [repoLoading, setRepoLoading] = useState(false);
  const [repoError, setRepoError] = useState<string | null>(null);
  const [githubTask, setGithubTask] = useState('Generate a GitHub Actions CI workflow that runs lint, tests, and production build');
  const [githubAssistLoading, setGithubAssistLoading] = useState(false);
  const [githubResult, setGithubResult] = useState<GitHubAssistResult>({
    title: 'CI Pipeline & Pull Request Checklist',
    summary: 'Automated build, lint, and test workflow ready to commit under .github/workflows/ci.yml.',
    commands: [
      { command: 'git checkout -b chore/add-ci-workflow', purpose: 'Create isolated feature branch' },
      { command: 'git add .github/workflows/ci.yml && git commit -m "ci: add build and test workflow"', purpose: 'Stage and commit pipeline config' },
      { command: 'git push -u origin chore/add-ci-workflow', purpose: 'Push branch for PR review' },
    ],
    artifactFilename: '.github/workflows/ci.yml',
    artifactContent: `name: CI\non:\n  push:\n    branches: [ main ]\n  pull_request:\n    branches: [ main ]\njobs:\n  verify:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4\n        with:\n          node-version: 20\n      - run: npm ci\n      - run: npm run lint\n      - run: npm run build`,
    checklist: ['Verify branch protection on main', 'Confirm CI status checks pass before merge'],
  });

  // Terminal Command Assistant State
  const [targetShell, setTargetShell] = useState('Windows PowerShell');
  const [terminalPrompt, setTerminalPrompt] = useState('Find and kill any process listening on port 3000 cleanly');
  const [terminalLoading, setTerminalLoading] = useState(false);
  const [terminalResult, setTerminalResult] = useState<TerminalResult>({
    summary: 'Inspects TCP connections on port 3000 and stops the owning process cleanly.',
    primaryCommand: 'Get-NetTCPConnection -LocalPort 3000 | ForEach-Object { Stop-Process -Id $_.OwningProcess -Confirm }',
    riskLevel: 'caution',
    flags: [
      { token: '-LocalPort 3000', meaning: 'Filters active network sockets bound to port 3000' },
      { token: 'Stop-Process -Confirm', meaning: 'Prompts before terminating each matched PID' },
    ],
    alternatives: [
      { os: 'Linux / macOS Bash', command: 'lsof -ti:3000 | xargs -r kill -15' },
      { os: 'Windows CMD', command: 'netstat -ano | findstr :3000' },
    ],
    safetyNote: 'Use -Confirm before terminating system services; inspect OwningProcess first if unsure.',
  });

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const handleInspectRepo = async () => {
    if (!repoSlug.trim()) return;
    setRepoLoading(true);
    setRepoError(null);
    try {
      const res = await fetch(`/api/coding/github-repo?repo=${encodeURIComponent(repoSlug.trim())}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Repository lookup failed');
      setRepoInfo(data);
    } catch (err: any) {
      setRepoError(err?.message || 'Unable to inspect repository.');
    } finally {
      setRepoLoading(false);
    }
  };

  const handleGenerateGithubWorkflow = async () => {
    if (!githubTask.trim()) return;
    setGithubAssistLoading(true);
    try {
      const res = await fetch('/api/coding/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'github',
          prompt: githubTask,
          extra: { repo: repoSlug, repoInfo },
        }),
      });
      if (!res.ok) throw new Error('GitHub assistant request failed');
      const data = await res.json();
      if (data.title || data.artifactContent) {
        setGithubResult({
          title: data.title || 'GitHub Workflow Output',
          summary: data.summary || '',
          commands: Array.isArray(data.commands) ? data.commands : [],
          artifactFilename: data.artifactFilename || 'workflow.md',
          artifactContent: data.artifactContent || '',
          checklist: Array.isArray(data.checklist) ? data.checklist : [],
        });
      }
    } catch (err: any) {
      setRepoError(err?.message || 'Unable to generate GitHub plan.');
    } finally {
      setGithubAssistLoading(false);
    }
  };

  const handleGenerateTerminalCmd = async () => {
    if (!terminalPrompt.trim()) return;
    setTerminalLoading(true);
    try {
      const res = await fetch('/api/coding/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'terminal',
          prompt: terminalPrompt,
          extra: { shell: targetShell },
        }),
      });
      if (!res.ok) throw new Error('Terminal assistant request failed');
      const data = await res.json();
      if (data.primaryCommand) {
        setTerminalResult({
          summary: data.summary || '',
          primaryCommand: data.primaryCommand,
          riskLevel: data.riskLevel || 'safe',
          flags: Array.isArray(data.flags) ? data.flags : [],
          alternatives: Array.isArray(data.alternatives) ? data.alternatives : [],
          safetyNote: data.safetyNote || 'Review command flags before executing.',
        });
      }
    } finally {
      setTerminalLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Left: GitHub Repository Assistant */}
      <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
        <div className="flex items-center justify-between border-b border-cyan-950 pb-2">
          <div className="flex items-center gap-2 text-sm font-bold text-cyan-200">
            <GitBranch className="w-4 h-4 text-cyan-400" />
            <span>GitHub Repository Assistant</span>
          </div>
          {repoInfo && (
            <a
              href={repoInfo.htmlUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-[11px] text-cyan-300 hover:underline"
            >
              <span>Open Repo</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>

        {/* Live GitHub Repo Lookup */}
        <div className="flex gap-2">
          <input
            type="text"
            value={repoSlug}
            onChange={(e) => setRepoSlug(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleInspectRepo()}
            placeholder="owner/repo or https://github.com/owner/repo"
            className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
          />
          <button
            type="button"
            onClick={handleInspectRepo}
            disabled={repoLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-cyan-200 cursor-pointer shrink-0"
          >
            <Search className="w-3.5 h-3.5" />
            <span>{repoLoading ? 'Fetching...' : 'Inspect Repo'}</span>
          </button>
        </div>

        {repoError && <div className="text-xs text-rose-300">{repoError}</div>}

        {repoInfo && (
          <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 space-y-2 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-slate-100">{repoInfo.fullName}</span>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {repoInfo.primaryLanguage} · {repoInfo.stars.toLocaleString()} stars · {repoInfo.forks.toLocaleString()} forks · Branch: {repoInfo.defaultBranch}
              </span>
            </div>
            <p className="text-[11px] text-slate-300">{repoInfo.description}</p>
            {repoInfo.files.length > 0 && (
              <div className="max-h-32 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-1 pt-1 border-t border-slate-800">
                {repoInfo.files.map((item) => (
                  <a
                    key={item.path}
                    href={item.htmlUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-slate-800 text-[11px] text-slate-300 truncate"
                  >
                    {item.type === 'dir' ? (
                      <Folder className="w-3 h-3 text-amber-400 shrink-0" />
                    ) : (
                      <FileCode2 className="w-3 h-3 text-cyan-400 shrink-0" />
                    )}
                    <span className="truncate">{item.name}</span>
                  </a>
                ))}
              </div>
            )}
          </div>
        )}

        {/* GitHub AI Workflow Generator */}
        <div className="space-y-2 pt-1">
          <div className="flex gap-2">
            <input
              type="text"
              value={githubTask}
              onChange={(e) => setGithubTask(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleGenerateGithubWorkflow()}
              placeholder="Ask for PR template, CI/CD YAML, rebase recovery, commit message..."
              className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="button"
              onClick={handleGenerateGithubWorkflow}
              disabled={githubAssistLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{githubAssistLoading ? 'Working...' : 'Assist'}</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5 text-[11px]">
            {[
              'Undo last commit safely without losing changes',
              'Write a detailed Pull Request description',
              'Create Docker build & push GitHub Action',
            ].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setGithubTask(q)}
                className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-cyan-300 cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5 pt-2 border-t border-slate-800">
          <div>
            <div className="text-xs font-bold text-cyan-200">{githubResult.title}</div>
            <div className="text-[11px] text-slate-400">{githubResult.summary}</div>
          </div>

          {githubResult.commands.map((cmd, idx) => (
            <div key={idx} className="p-2 rounded bg-slate-900 border border-slate-800 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs text-emerald-300 truncate">$ {cmd.command}</div>
                <div className="text-[10px] text-slate-400">{cmd.purpose}</div>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(`gh-cmd-${idx}`, cmd.command)}
                className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer shrink-0"
              >
                {copiedId === `gh-cmd-${idx}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              </button>
            </div>
          ))}

          {githubResult.artifactContent && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] text-slate-300">
                <span>{githubResult.artifactFilename}</span>
                <button
                  type="button"
                  onClick={() => handleCopy('gh-artifact', githubResult.artifactContent)}
                  className="flex items-center gap-1 text-cyan-300 cursor-pointer"
                >
                  {copiedId === 'gh-artifact' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>Copy File</span>
                </button>
              </div>
              <pre className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-cyan-100 overflow-x-auto max-h-48">
                {githubResult.artifactContent}
              </pre>
            </div>
          )}
        </div>
      </div>

      {/* Right: Terminal Command Assistant */}
      <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3 flex flex-col">
        <div className="flex items-center justify-between border-b border-cyan-950 pb-2">
          <div className="flex items-center gap-2 text-sm font-bold text-cyan-200">
            <Terminal className="w-4 h-4 text-emerald-400" />
            <span>Terminal Command Assistant</span>
          </div>
          <select
            value={targetShell}
            onChange={(e) => setTargetShell(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-cyan-200 focus:outline-none"
          >
            <option value="Windows PowerShell">Windows PowerShell</option>
            <option value="Linux Bash">Linux Bash</option>
            <option value="macOS Zsh">macOS Zsh</option>
            <option value="Docker & Kubernetes">Docker & Kubernetes</option>
          </select>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={terminalPrompt}
            onChange={(e) => setTerminalPrompt(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleGenerateTerminalCmd()}
            placeholder="Describe the terminal operation you want to run..."
            className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
          />
          <button
            type="button"
            onClick={handleGenerateTerminalCmd}
            disabled={terminalLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{terminalLoading ? 'Building...' : 'Build Command'}</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 text-[11px]">
          {[
            'Find largest files over 100MB recursively',
            'Compress folder into tar.gz excluding node_modules',
            'Check open listening ports and active processes',
          ].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setTerminalPrompt(preset)}
              className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-cyan-300 cursor-pointer"
            >
              {preset}
            </button>
          ))}
        </div>

        <div className="space-y-3 pt-2 border-t border-slate-800 flex-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300">{terminalResult.summary}</span>
            <span
              className={`flex items-center gap-1 text-[11px] font-bold shrink-0 ${
                terminalResult.riskLevel === 'destructive'
                  ? 'text-rose-400'
                  : terminalResult.riskLevel === 'caution'
                  ? 'text-amber-300'
                  : 'text-emerald-400'
              }`}
            >
              {terminalResult.riskLevel === 'safe' ? (
                <ShieldCheck className="w-3.5 h-3.5" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5" />
              )}
              <span>Risk: {terminalResult.riskLevel}</span>
            </span>
          </div>

          <div className="p-3 rounded-lg bg-slate-900 border border-cyan-800/60 flex items-center justify-between gap-2">
            <code className="text-xs text-emerald-300 break-all">{terminalResult.primaryCommand}</code>
            <button
              type="button"
              onClick={() => handleCopy('term-main', terminalResult.primaryCommand)}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-100 cursor-pointer shrink-0"
            >
              {copiedId === 'term-main' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>Copy</span>
            </button>
          </div>

          {terminalResult.flags.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-slate-400">Flag Breakdown</div>
              {terminalResult.flags.map((f, idx) => (
                <div key={idx} className="text-xs flex items-start gap-2 bg-slate-900/60 px-2.5 py-1.5 rounded border border-slate-800/80">
                  <code className="text-cyan-300 shrink-0">{f.token}</code>
                  <span className="text-slate-300 text-[11px]">{f.meaning}</span>
                </div>
              ))}
            </div>
          )}

          {terminalResult.alternatives.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-slate-400">Cross-Platform Equivalents</div>
              {terminalResult.alternatives.map((alt, idx) => (
                <div key={idx} className="flex items-center justify-between gap-2 bg-slate-900/60 px-2.5 py-1.5 rounded border border-slate-800/80 text-[11px]">
                  <div className="min-w-0">
                    <span className="text-slate-400 mr-2">{alt.os}:</span>
                    <code className="text-cyan-200 break-all">{alt.command}</code>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(`term-alt-${idx}`, alt.command)}
                    className="text-slate-300 hover:text-white cursor-pointer shrink-0"
                  >
                    {copiedId === `term-alt-${idx}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="text-[11px] text-amber-200/90 bg-amber-950/30 border border-amber-900/60 px-3 py-2 rounded-lg">
            {terminalResult.safetyNote}
          </div>
        </div>
      </div>
    </div>
  );
};
